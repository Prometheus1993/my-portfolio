import AntwerpMapSvg from "@/components/workspace/AntwerpMapSvg";
import Workspace from "@/components/workspace/Workspace";

export default function PreviewPage() {
  return <Workspace backdrop={<AntwerpMapSvg />} />;
}
