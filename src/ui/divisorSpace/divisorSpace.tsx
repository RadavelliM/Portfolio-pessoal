import React from "react";

import Div from "./divisorSpace";

export default function DivisorSpace({ space }: { space: string }) {
    return <Div space={space} className="divisorSpace"></Div>;
}
