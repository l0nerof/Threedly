import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const BUCKET = "models";
const DEMO_FOLDER = new URL("../public/demo/", import.meta.url);
/** Paths of the SQL seed: there have never been files behind them. */
const PLACEHOLDER = "demo/";

/**
 * The row of `model_files` for a demo model. The app only signs a path made of
 * the creator, the model and the file name (`buildModelUploadStoragePath`).
 */
export function demoFileRow({ id, slug, creator_id }, size) {
  const fileName = `${slug}.glb`;

  return {
    // The ids of the SQL seed: twos for the ones of the model.
    id: `22222222-2222-2222-2222-222222222${id.slice(-3)}`,
    model_id: id,
    storage_provider: "supabase",
    bucket: BUCKET,
    object_path: `${creator_id}/${id}/${fileName}`,
    file_name: fileName,
    format: "glb",
    file_size_bytes: size,
    is_primary: true,
  };
}

/** A file that the creator published over the demo's own one stays. */
export function isDemoFileMissing(row, current) {
  if (!current || current.object_path.startsWith(PLACEHOLDER)) return true;
  return (
    current.object_path === row.object_path &&
    current.file_size_bytes !== row.file_size_bytes
  );
}

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is missing. Run the script through \`npm run db:start\`, \`npm run db:reset\`, or \`npm run db:seed\`.`,
    );
  }
  return value;
}

async function main() {
  const admin = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  // There are no FBX and 3ds Max files in the demo: those models keep the
  // answer for a file that the storage does not have.
  const { data: models, error } = await admin
    .from("models")
    .select("id, slug, creator_id, model_files(object_path, file_size_bytes)")
    .eq("status", "published")
    .eq("file_format", "glb")
    .eq("model_files.is_primary", true)
    .like("preview_model_path", "/demo/%")
    .not("creator_id", "is", null);
  if (error) throw error;

  let added = 0;
  await Promise.all(
    models.map(async (model) => {
      const file = await readFile(new URL(`${model.slug}.glb`, DEMO_FOLDER));
      const row = demoFileRow(model, file.byteLength);
      if (!isDemoFileMissing(row, model.model_files[0])) return;

      const { error: uploadError } = await admin.storage
        .from(BUCKET)
        .upload(row.object_path, file, {
          contentType: "model/gltf-binary",
          upsert: true,
        });
      if (uploadError) throw uploadError;

      const { error: rowError } = await admin.from("model_files").upsert(row);
      if (rowError) throw rowError;
      added += 1;
    }),
  );

  if (added > 0) console.log(`Added the files of ${added} demo models.`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
