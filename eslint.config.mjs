import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [{ ignores: ["public/draco/**"] }, ...nextCoreWebVitals, ...nextTypescript];

export default eslintConfig;
