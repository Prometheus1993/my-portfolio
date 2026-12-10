import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [{ ignores: ["public/draco/**", "brag-output/**"] }, ...nextCoreWebVitals, ...nextTypescript];

export default eslintConfig;
