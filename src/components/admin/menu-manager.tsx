"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Settings2,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { VegBadge } from "@/components/site/veg-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

type ItemDraft = {
  name: string;
  categoryId: string;
  price: string;
  description: string;
  imageUrl: string;
  isVegetarian: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
};

async function callApi<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const payload = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? "Something went wrong.");
  return payload;
}

export function MenuManager({
  categories: initialCategories,
  items: initialItems,
}: {
  categories: MenuCategory[];
  items: MenuItem[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [items, setItems] = useState(initialItems);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [itemDialog, setItemDialog] = useState<{
    open: boolean;
    item?: MenuItem;
    categoryId?: string;
  }>({ open: false });
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [toDelete, setToDelete] = useState<{ type: "item" | "category"; id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const visibleGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sortedCategories
      .filter((category) => activeCategory === "all" || category.id === activeCategory)
      .map((category) => ({
        category,
        items: items
          .filter((item) => item.categoryId === category.id)
          .filter((item) =>
            needle
              ? `${item.name} ${item.description}`.toLowerCase().includes(needle)
              : true,
          )
          .sort((a, b) => a.sortOrder - b.sortOrder),
      }))
      .filter((group) => group.items.length > 0 || (!needle && activeCategory === group.category.id));
  }, [sortedCategories, items, activeCategory, query]);

  const patchItem = async (item: MenuItem, patch: Partial<MenuItem>) => {
    setBusy(item.id);
    try {
      const result = await callApi<{ item: MenuItem }>(`/api/admin/menu/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      setItems((current) =>
        current.map((row) => (row.id === result.item.id ? result.item : row)),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the item.");
    } finally {
      setBusy(null);
    }
  };

  const reorderItem = async (item: MenuItem, direction: "up" | "down") => {
    const siblings = items
      .filter((row) => row.categoryId === item.categoryId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const index = siblings.findIndex((row) => row.id === item.id);
    const neighbour = siblings[index + (direction === "up" ? -1 : 1)];
    if (!neighbour) return;

    setItems((current) =>
      current.map((row) => {
        if (row.id === item.id) return { ...row, sortOrder: neighbour.sortOrder };
        if (row.id === neighbour.id) return { ...row, sortOrder: item.sortOrder };
        return row;
      }),
    );

    try {
      await callApi("/api/admin/menu/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "item", id: item.id, direction }),
      });
    } catch (error) {
      setItems((current) =>
        current.map((row) => {
          if (row.id === item.id) return item;
          if (row.id === neighbour.id) return neighbour;
          return row;
        }),
      );
      toast.error(error instanceof Error ? error.message : "Could not reorder.");
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await callApi(
        `/api/admin/menu/${toDelete.type === "item" ? "items" : "categories"}/${toDelete.id}`,
        { method: "DELETE" },
      );
      if (toDelete.type === "item") {
        setItems((current) => current.filter((row) => row.id !== toDelete.id));
      } else {
        setCategories((current) => current.filter((row) => row.id !== toDelete.id));
        setItems((current) => current.filter((row) => row.categoryId !== toDelete.id));
      }
      toast.success(`${toDelete.name} deleted.`);
      setToDelete(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete.");
    } finally {
      setDeleting(false);
    }
  };

  const reorderCategory = async (category: MenuCategory, direction: "up" | "down") => {
    const index = sortedCategories.findIndex((row) => row.id === category.id);
    const neighbour = sortedCategories[index + (direction === "up" ? -1 : 1)];
    if (!neighbour) return;

    setCategories((current) =>
      current.map((row) => {
        if (row.id === category.id) return { ...row, sortOrder: neighbour.sortOrder };
        if (row.id === neighbour.id) return { ...row, sortOrder: category.sortOrder };
        return row;
      }),
    );

    try {
      await callApi("/api/admin/menu/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "category", id: category.id, direction }),
      });
    } catch (error) {
      setCategories((current) =>
        current.map((row) => {
          if (row.id === category.id) return category;
          if (row.id === neighbour.id) return neighbour;
          return row;
        }),
      );
      toast.error(error instanceof Error ? error.message : "Could not reorder.");
    }
  };

  const availableCount = items.filter((item) => item.isAvailable).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-espresso/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Kitchen &amp; bar</p>
          <h1 className="display mt-2 text-[clamp(2rem,3.4vw,2.9rem)]">The menu.</h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-clay">
            {availableCount} of {items.length} items are live on the website. Toggle an item
            off when it runs out — guests only see what&apos;s available.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/menu"
            target="_blank"
            className="inline-flex h-10 items-center gap-2 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:border-espresso/40"
          >
            Preview menu
            <ExternalLink className="size-3" strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={() => setCategoryManagerOpen(true)}
            className="inline-flex h-10 items-center gap-2 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:border-espresso/40"
          >
            <Settings2 className="size-3.5" strokeWidth={1.5} />
            Categories
          </button>
          <button
            type="button"
            onClick={() => setItemDialog({ open: true })}
            className="inline-flex h-10 items-center gap-2 bg-espresso px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft"
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
            New item
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-3 border border-espresso/10 bg-[#f8f5ef] p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-clay" strokeWidth={1.5} />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes…"
            className="h-10 border-espresso/10 bg-white/50 pl-9 text-[12px]"
            aria-label="Search menu items"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <CategoryChip
            label="All"
            count={items.length}
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
          />
          {sortedCategories.map((category) => (
            <CategoryChip
              key={category.id}
              label={category.name}
              count={items.filter((item) => item.categoryId === category.id).length}
              active={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              muted={!category.isActive}
            />
          ))}
        </div>
      </div>

      {visibleGroups.length === 0 ? (
        <div className="border border-espresso/10 bg-[#f8f5ef] px-5 py-16 text-center">
          <p className="font-serif text-2xl font-light italic text-espresso/45">
            Nothing matches.
          </p>
          <p className="mt-2 text-[11.5px] text-clay">
            Try another search, or add a new dish.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleGroups.map((group) => (
            <section key={group.category.id} className="border border-espresso/10 bg-[#f8f5ef]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-espresso/10 bg-parchment/40 px-4 py-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-[10px] font-medium uppercase tracking-[0.16em] text-espresso">
                    {group.category.name}
                  </h2>
                  <span className="text-[9px] uppercase tracking-[0.12em] text-clay/60">
                    {group.items.length} item{group.items.length === 1 ? "" : "s"}
                  </span>
                  {!group.category.isActive && (
                    <span className="border border-espresso/15 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.1em] text-clay">
                      Hidden
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setItemDialog({ open: true, categoryId: group.category.id })
                  }
                  className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.12em] text-clay transition-colors hover:text-espresso"
                >
                  <Plus className="size-3" strokeWidth={1.5} />
                  Add to {group.category.name}
                </button>
              </div>

              {group.items.length === 0 ? (
                <p className="px-4 py-8 text-center text-[11.5px] text-clay/60">
                  No items in this category yet.
                </p>
              ) : (
                <ul className="divide-y divide-espresso/[0.07]">
                  {group.items.map((item, index) => (
                    <li
                      key={item.id}
                      className="grid gap-3 px-4 py-4 sm:grid-cols-[56px_1fr_90px_auto] sm:items-center sm:gap-4"
                    >
                      <div className="relative hidden size-14 overflow-hidden bg-sand sm:block">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-clay/40">
                            <ImagePlus className="size-4" strokeWidth={1.5} />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={cn("text-[13px] text-espresso", !item.isAvailable && "opacity-50")}>
                            {item.name}
                          </p>
                          <VegBadge vegetarian={item.isVegetarian} />
                          {item.isFeatured && (
                            <span className="text-[8px] uppercase tracking-[0.1em] text-terracotta">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-1 text-[10.5px] text-clay">
                          {item.description || "No description yet."}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 sm:block sm:text-right">
                        <p className="font-serif text-[15px] tabular-nums text-espresso">
                          {formatINR(item.price)}
                        </p>
                        <p className="text-[9px] uppercase tracking-[0.1em] text-clay/60 sm:mt-1">
                          {item.isAvailable ? "Live" : "Hidden"}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <div className="flex items-center gap-1">
                          <Switch
                            checked={item.isAvailable}
                            disabled={busy === item.id}
                            onCheckedChange={(checked) =>
                              void patchItem(item, { isAvailable: checked })
                            }
                            aria-label={`${item.name} availability`}
                          />
                          <button
                            type="button"
                            disabled={busy === item.id}
                            onClick={() => void patchItem(item, { isFeatured: !item.isFeatured })}
                            aria-label={item.isFeatured ? "Remove from featured" : "Mark as featured"}
                            className={cn(
                              "flex size-7 items-center justify-center transition-colors",
                              item.isFeatured
                                ? "text-terracotta"
                                : "text-clay/35 hover:text-clay",
                            )}
                          >
                            <Star
                              className={cn("size-3.5", item.isFeatured && "fill-terracotta")}
                              strokeWidth={1.5}
                            />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <IconButton
                            label="Move up"
                            onClick={() => void reorderItem(item, "up")}
                            disabled={index === 0 || busy === item.id}
                            icon={ArrowUp}
                          />
                          <IconButton
                            label="Move down"
                            onClick={() => void reorderItem(item, "down")}
                            disabled={index === group.items.length - 1 || busy === item.id}
                            icon={ArrowDown}
                          />
                          <IconButton
                            label="Edit item"
                            onClick={() => setItemDialog({ open: true, item })}
                            icon={Pencil}
                          />
                          <IconButton
                            label="Delete item"
                            tone="danger"
                            onClick={() =>
                              setToDelete({ type: "item", id: item.id, name: item.name })
                            }
                            icon={Trash2}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      {itemDialog.open && (
        <ItemDialog
          item={itemDialog.item}
          categories={sortedCategories}
          defaultCategoryId={
            itemDialog.categoryId ??
            (activeCategory !== "all" ? activeCategory : sortedCategories[0]?.id ?? "")
          }
          onClose={() => setItemDialog({ open: false })}
          onSaved={(item) => {
            setItems((current) => {
              const exists = current.some((row) => row.id === item.id);
              return exists
                ? current.map((row) => (row.id === item.id ? item : row))
                : [...current, item];
            });
            setItemDialog({ open: false });
          }}
        />
      )}

      <CategoryManager
        open={categoryManagerOpen}
        categories={sortedCategories}
        onClose={() => setCategoryManagerOpen(false)}
        onCreated={(category) => setCategories((current) => [...current, category])}
        onUpdated={(category) =>
          setCategories((current) =>
            current.map((row) => (row.id === category.id ? category : row)),
          )
        }
        onDeleted={(id) =>
          setCategories((current) => current.filter((row) => row.id !== id))
        }
        onReorder={reorderCategory}
      />

      <Dialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {toDelete?.type === "item" ? "dish" : "category"}?</DialogTitle>
            <DialogDescription>
              &ldquo;{toDelete?.name}&rdquo; will be removed
              {toDelete?.type === "category" ? " and its items will no longer be reachable" : ""}.
              This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setToDelete(null)}
              className="h-10 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso/70 transition-colors hover:border-espresso/40"
            >
              Keep it
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void confirmDelete()}
              className="inline-flex h-10 items-center gap-2 bg-[#8c3b2e] px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-[#7a3327] disabled:opacity-60"
            >
              {deleting && <Loader2 className="size-3.5 animate-spin" />}
              Delete
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoryChip({
  label,
  count,
  active,
  onClick,
  muted,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 border px-3 py-2 text-[9px] font-medium uppercase tracking-[0.1em] transition-colors",
        active
          ? "border-espresso bg-espresso text-cream"
          : "border-espresso/12 bg-white/40 text-espresso/60 hover:border-espresso/30",
        muted && !active && "opacity-50",
      )}
    >
      {label}
      <span className={cn("text-[8px] tabular-nums", active ? "text-cream/60" : "text-clay/60")}>
        {count}
      </span>
    </button>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  icon: typeof ArrowUp;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        "flex size-7 items-center justify-center text-clay/50 transition-colors hover:bg-espresso/[0.06] hover:text-espresso disabled:pointer-events-none disabled:opacity-25",
        tone === "danger" && "hover:bg-[#8c3b2e]/10 hover:text-[#8c3b2e]",
      )}
    >
      <Icon className="size-3.5" strokeWidth={1.5} />
    </button>
  );
}

function ItemDialog({
  item,
  categories,
  defaultCategoryId,
  onClose,
  onSaved,
}: {
  item?: MenuItem;
  categories: MenuCategory[];
  defaultCategoryId: string;
  onClose: () => void;
  onSaved: (item: MenuItem) => void;
}) {
  const [draft, setDraft] = useState<ItemDraft>(() => emptyDraft(item, defaultCategoryId));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      onClose();
      setDraft(emptyDraft(undefined, defaultCategoryId));
      setError(null);
    }
  };

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/menu/upload", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error ?? "Upload failed.");
      setDraft((current) => ({ ...current, imageUrl: result.url as string }));
      toast.success("Image uploaded.");
    } catch (uploadError) {
      toast.error(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setError(null);
    if (!draft.name.trim()) return setError("Give the dish a name.");
    if (!draft.categoryId) return setError("Choose a category.");
    if (!draft.price || Number(draft.price) < 0) return setError("Enter a valid price.");
    if (!draft.imageUrl.trim()) return setError("Add an image URL or upload a photo.");

    setSaving(true);
    try {
      const body = {
        name: draft.name.trim(),
        categoryId: draft.categoryId,
        price: Number(draft.price),
        description: draft.description.trim(),
        imageUrl: draft.imageUrl.trim(),
        isVegetarian: draft.isVegetarian,
        isFeatured: draft.isFeatured,
        isAvailable: draft.isAvailable,
      };
      const result = await callApi<{ item: MenuItem }>(
        item ? `/api/admin/menu/items/${item.id}` : "/api/admin/menu/items",
        {
          method: item ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      toast.success(item ? "Dish updated." : "Dish added to the menu.");
      onSaved(result.item);
      handleOpenChange(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the dish.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item ? "Edit dish" : "New dish"}</DialogTitle>
          <DialogDescription>
            Changes appear on the public menu immediately when the item is live.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="item-name">Name</Label>
            <Input
              id="item-name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="Truffle mushroom toast"
            />
          </div>

          <div>
            <Label>Category</Label>
            <Select
              value={draft.categoryId}
              onValueChange={(value) => setDraft({ ...draft, categoryId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="item-price">Price (INR)</Label>
            <Input
              id="item-price"
              type="number"
              min={0}
              step={10}
              value={draft.price}
              onChange={(event) => setDraft({ ...draft, price: event.target.value })}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="item-description">Description</Label>
            <Textarea
              id="item-description"
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              placeholder="Slow-cooked wild mushrooms, truffle cream and parmesan on dark rye."
              className="min-h-[76px]"
              maxLength={400}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="item-image">Image</Label>
            <div className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden border border-espresso/10 bg-sand">
                {draft.imageUrl ? (
                  <Image src={draft.imageUrl} alt="Dish preview" fill sizes="64px" className="object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center text-clay/40">
                    <ImagePlus className="size-4" strokeWidth={1.5} />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Input
                  id="item-image"
                  value={draft.imageUrl}
                  onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
                  placeholder="https://images.unsplash.com/…"
                  className="text-[12px]"
                />
                <div className="mt-2 flex items-center gap-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void upload(file);
                      event.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.12em] text-clay transition-colors hover:text-espresso disabled:opacity-50"
                  >
                    {uploading ? <Loader2 className="size-3 animate-spin" /> : <ImagePlus className="size-3" strokeWidth={1.5} />}
                    {uploading ? "Uploading…" : "Upload a photo"}
                  </button>
                  <span className="text-[9px] text-clay/50">JPG, PNG, WebP · max 5 MB</span>
                </div>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 grid gap-3 border-y border-espresso/10 py-4 sm:grid-cols-3">
            <ToggleRow
              label="Vegetarian"
              checked={draft.isVegetarian}
              onChange={(checked) => setDraft({ ...draft, isVegetarian: checked })}
            />
            <ToggleRow
              label="Featured"
              checked={draft.isFeatured}
              onChange={(checked) => setDraft({ ...draft, isFeatured: checked })}
            />
            <ToggleRow
              label="Available"
              checked={draft.isAvailable}
              onChange={(checked) => setDraft({ ...draft, isAvailable: checked })}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[11.5px] text-[#8c3b2e]">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-espresso/10 pt-4">
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="h-10 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso/70 transition-colors hover:border-espresso/40"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void save()}
            className="inline-flex h-10 items-center gap-2 bg-espresso px-5 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft disabled:opacity-60"
          >
            {saving && <Loader2 className="size-3.5 animate-spin" />}
            {item ? "Save dish" : "Add dish"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function emptyDraft(item: MenuItem | undefined, categoryId: string): ItemDraft {
  return {
    name: item?.name ?? "",
    categoryId: item?.categoryId ?? categoryId,
    price: item ? String(item.price) : "",
    description: item?.description ?? "",
    imageUrl: item?.imageUrl ?? "",
    isVegetarian: item?.isVegetarian ?? true,
    isFeatured: item?.isFeatured ?? false,
    isAvailable: item?.isAvailable ?? true,
  };
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.12em] text-espresso/70">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function CategoryManager({
  open,
  categories,
  onClose,
  onCreated,
  onUpdated,
  onDeleted,
  onReorder,
}: {
  open: boolean;
  categories: MenuCategory[];
  onClose: () => void;
  onCreated: (category: MenuCategory) => void;
  onUpdated: (category: MenuCategory) => void;
  onDeleted: (id: string) => void;
  onReorder: (category: MenuCategory, direction: "up" | "down") => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [edits, setEdits] = useState<Record<string, { name: string; slug: string; description: string }>>({});

  const addCategory = async () => {
    if (!name.trim() || !slug.trim()) {
      toast.error("Give the category a name and slug.");
      return;
    }
    setSaving(true);
    try {
      const result = await callApi<{ category: MenuCategory }>("/api/admin/menu/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description, isActive: true }),
      });
      onCreated(result.category);
      setName("");
      setSlug("");
      setDescription("");
      toast.success("Category added.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add category.");
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (category: MenuCategory) => {
    const edit = edits[category.id];
    if (!edit) return;
    try {
      const result = await callApi<{ category: MenuCategory }>(
        `/api/admin/menu/categories/${category.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(edit),
        },
      );
      onUpdated(result.category);
      setEdits((current) => {
        const next = { ...current };
        delete next[category.id];
        return next;
      });
      toast.success("Category saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save category.");
    }
  };

  const toggleActive = async (category: MenuCategory, active: boolean) => {
    try {
      const result = await callApi<{ category: MenuCategory }>(
        `/api/admin/menu/categories/${category.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: active }),
        },
      );
      onUpdated(result.category);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update category.");
    }
  };

  const removeCategory = async (category: MenuCategory) => {
    try {
      await callApi(`/api/admin/menu/categories/${category.id}`, { method: "DELETE" });
      onDeleted(category.id);
      toast.success("Category deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete category.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Menu categories</DialogTitle>
          <DialogDescription>
            Categories are the sections guests see. Rename, reorder or hide them here.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 border border-espresso/10 bg-parchment/30 p-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
            <Input
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSlug(
                  event.target.value
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                );
              }}
              placeholder="New category name"
              className="h-9 text-[12px]"
            />
            <Input
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="slug"
              className="h-9 text-[12px]"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => void addCategory()}
              className="inline-flex h-9 items-center justify-center gap-1.5 bg-espresso px-3 text-[9px] font-medium uppercase tracking-[0.12em] text-cream transition-colors hover:bg-espresso-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="size-3 animate-spin" /> : <Plus className="size-3" strokeWidth={1.5} />}
              Add
            </button>
          </div>
          <Input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short description (optional)"
            className="h-9 text-[12px]"
          />
        </div>

        <ul className="max-h-[45vh] divide-y divide-espresso/[0.07] overflow-y-auto border border-espresso/10">
          {categories.map((category, index) => {
            const edit = edits[category.id];
            return (
              <li key={category.id} className="bg-[#f8f5ef] p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_150px_auto]">
                  <Input
                    value={edit?.name ?? category.name}
                    onChange={(event) =>
                      setEdits((current) => ({
                        ...current,
                        [category.id]: {
                          name: event.target.value,
                          slug: edit?.slug ?? category.slug,
                          description: edit?.description ?? category.description,
                        },
                      }))
                    }
                    className="h-8 text-[12px]"
                    aria-label={`Name for ${category.name}`}
                  />
                  <Input
                    value={edit?.slug ?? category.slug}
                    onChange={(event) =>
                      setEdits((current) => ({
                        ...current,
                        [category.id]: {
                          name: edit?.name ?? category.name,
                          slug: event.target.value,
                          description: edit?.description ?? category.description,
                        },
                      }))
                    }
                    className="h-8 text-[11px]"
                    aria-label={`Slug for ${category.name}`}
                  />
                  <div className="flex items-center justify-end gap-1">
                    {edit && (
                      <button
                        type="button"
                        onClick={() => void saveCategory(category)}
                        className="h-8 bg-espresso px-2.5 text-[8px] font-medium uppercase tracking-[0.1em] text-cream"
                      >
                        Save
                      </button>
                    )}
                    <IconButton label="Move up" onClick={() => onReorder(category, "up")} disabled={index === 0} icon={ArrowUp} />
                    <IconButton
                      label="Move down"
                      onClick={() => onReorder(category, "down")}
                      disabled={index === categories.length - 1}
                      icon={ArrowDown}
                    />
                    <IconButton
                      label="Delete category"
                      tone="danger"
                      onClick={() => void removeCategory(category)}
                      icon={Trash2}
                    />
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="truncate text-[10px] text-clay">
                    {(edit?.description ?? category.description) || "No description"}
                  </p>
                  <label className="flex shrink-0 items-center gap-2 text-[9px] uppercase tracking-[0.1em] text-clay">
                    Visible
                    <Switch
                      checked={category.isActive}
                      onCheckedChange={(checked) => void toggleActive(category, checked)}
                    />
                  </label>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="text-[10px] leading-relaxed text-clay/60">
          Hiding a category removes it and its dishes from the public menu. Deleting is
          only possible once a category is empty.
        </p>
      </DialogContent>
    </Dialog>
  );
}
