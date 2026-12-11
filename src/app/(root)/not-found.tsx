import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RootNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-zinc-50 px-4 py-16">
      <Card className="w-full max-w-lg border-zinc-200 shadow-sm">
        <CardHeader className="space-y-3 text-center sm:text-left">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-zinc-200/80 text-zinc-600 sm:mx-0">
            <FileQuestion className="size-7" aria-hidden />
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#80bd50]">
            404
          </p>
          <CardTitle className="text-2xl text-zinc-900">Page not found</CardTitle>
          <CardDescription className="text-zinc-600">
            The link you followed may be broken, or the page may have been moved.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-zinc-500">
          Check the URL, or use one of the links below to get back on track.
        </CardContent>
        <CardFooter className="flex flex-wrap gap-3">
          <Button
            type="button"
            nativeButton={false}
            render={<Link href="/" />}
            className="bg-[#80bd50] text-white hover:bg-[#6da640]"
          >
            Go home
          </Button>
          <Button type="button" variant="outline" nativeButton={false} render={<Link href="/equipment" />}>
            Browse equipment
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
