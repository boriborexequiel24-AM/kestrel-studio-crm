import { AskProvider } from "@/components/ai/ask-context";
import { AskSlot, SideBar, TopBar } from "@/components/app/top-bar";

// The app frame for every signed-in screen. Each screen checks for a live
// Sandbox itself (requireLiveSandbox) inside its own Suspense boundary.
// Below the `wide` breakpoint the frame is a bar on top; from there up, a sidebar.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AskProvider>
      <div className="min-h-screen wide:flex">
        <SideBar />
        <div className="min-w-0 flex-1">
          <TopBar />
          <main tabIndex={-1} className="mx-auto max-w-[1440px] px-4 pt-6 pb-16 outline-none md:px-6 wide:mx-0 wide:max-w-[1680px] wide:px-8 wide:pt-8">
            {children}
          </main>
        </div>
      </div>
      <AskSlot />
    </AskProvider>
  );
}
