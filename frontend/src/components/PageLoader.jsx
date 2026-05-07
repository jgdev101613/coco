import { LoaderIcon } from "lucide-react";

const PageLoader = () => {
  return (
    <div className="flex h-dvh items-center justify-center">
      <LoaderIcon className="size-10 animate-spin text-primary" />
    </div>
  );
};

export default PageLoader;
