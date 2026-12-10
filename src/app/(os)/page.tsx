import AntwerpMapSvg from "@/components/workspace/AntwerpMapSvg";
import Workspace from "@/components/workspace/Workspace";

export default function HomePage() {
  return <Workspace backdrop={<AntwerpMapSvg />} startInMap={false} />;
}
