import type { Metadata } from "next";
import AntwerpMapSvg from "@/components/workspace/AntwerpMapSvg";
import Workspace from "@/components/workspace/Workspace";

export const metadata: Metadata = {
  title: "Workspace OS (preview)",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ searchParams }: PageProps<"/preview">) {
  const { view } = await searchParams;
  const startInMap = view === "top" || view === "bird";
  return <Workspace backdrop={<AntwerpMapSvg />} startInMap={startInMap} />;
}
