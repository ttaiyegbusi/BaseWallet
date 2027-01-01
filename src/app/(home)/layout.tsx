import { HomeHeader } from "@/components/header-tabs/home-header";
import { HomeScene } from "@/features/search/components/home-scene";

/** The first pages of the tabs share a scene, so it stays still between them. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <HomeHeader />
      <HomeScene>{children}</HomeScene>
    </div>
  );
}
