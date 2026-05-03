import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Menu, Search } from "lucide-react"

interface HeaderProps {
  search: string
  setSearch: (query: string) => void
  setSidebarOpen: (isOpen: boolean) => void
  activeTag: string
}

export default function Header({
  search,
  setSearch,
  setSidebarOpen,
  activeTag,
}: HeaderProps) {
  return (
    <header className="z-10 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60 lg:px-8">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h2 className="hidden text-lg font-semibold text-muted-foreground sm:block">
          {activeTag === "All" ? "Master Curriculum" : `${activeTag} Track`}
        </h2>
      </div>

      <div className="relative ml-auto w-full max-w-sm">
        <Search className="absolute top-1.5 left-1.5 size-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search subjects..."
          className="border-none bg-muted/50 pl-8 focus-visible:ring-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
    </header>
  )
}
