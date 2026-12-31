import { Fragment } from "react";

/** A username as people see it. A long one breaks after an underscore. */
function Username({ username }: { username: string }) {
  const [start, ...rest] = username.split("_");

  return (
    <>
      @{start}
      {rest.map((part, index) => (
        <Fragment key={index}>
          _<wbr />
          {part}
        </Fragment>
      ))}
    </>
  );
}

export default Username;
