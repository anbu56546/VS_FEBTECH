import { useEffect, useMemo, useState } from "react";

import {
  useGetGallery,
  useGetGalleryCategories,
  useCreateGalleryItem,
  useUpdateGalleryItem,
  useDeleteGalleryItem,
  getGetGalleryQueryKey,
} from "@workspace/api-client-react";

import type { GalleryItem } from "@workspace/api-client-react";

import { useQueryClient } from "@tanstack/react-query";

import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Image,
} from "lucide-react";

type GalleryForm = {
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  visible: boolean;
  sortOrder: number;
};

function emptyForm(): GalleryForm {
  return {
    title: "",
    description: "",
    category: "Gates",
    imageUrl: "",
    visible: true,
    sortOrder: 0,
  };
}

const isCloudinaryConsoleUrl = (url: string) => /console\.cloudinary\.com\//i.test(url);
const isDirectImageUrl = (url: string) => {
  if (!url || typeof url !== "string") {
    return false;
  }

  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return false;
  }

  if (isCloudinaryConsoleUrl(trimmed)) {
    return false;
  }

  return /\.(jpe?g|png|webp|gif|svg|avif|bmp|tiff)(\?.*)?$/i.test(trimmed) || /res\.cloudinary\.com\/.+\/(image|video)\/upload/i.test(trimmed);
};

export default function GalleryPage() {
  const [isLoading, setIsLoading] = useState(true);

  const create = useCreateGalleryItem();
  const update = useUpdateGalleryItem();
  const del = useDeleteGalleryItem();

  const qc = useQueryClient();

  const { toast } = useToast();

  const [open, setOpen] = useState(false);

  const [editing, setEditing] =
    useState<GalleryItem | null>(null);

  const [form, setForm] =
    useState<GalleryForm>(emptyForm());

  const [uploading, setUploading] =
    useState(false);

  const [filterCat, setFilterCat] =
    useState("All");

  const [galleryItems, setGalleryItems] =
    useState<any[]>([]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          galleryItems
            .map((item) => item.category?.toString().trim() || "")
            .filter(Boolean)
        )
      ),
    ],
    [galleryItems]
  );

  useEffect(() => {
    loadGallery();
  }, []);

async function loadGallery() {
  setIsLoading(true);

  try {
    const querySnapshot = await getDocs(
      collection(db, "gallery")
    );

    const data: any[] = [];

    querySnapshot.forEach((doc) => {
      data.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    setGalleryItems(data);
  } catch (error) {
    console.log(error);
  } finally {
    setIsLoading(false);
  }
}



  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);

    setForm({
      title: item.title,
      description: item.description ?? "",
      category: item.category,
      imageUrl: item.imageUrl,
      visible: item.visible,
      sortOrder: item.sortOrder ?? 0,
    });

    setOpen(true);
  }

  async function uploadImage(file: File) {
    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("file", file);

      formData.append(
        "upload_preset",
        "vsfabtech"
      );

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/dxvzbxwws/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      console.log(data);

      if (data.secure_url) {
        setForm((prev) => ({
          ...prev,
          imageUrl: data.secure_url,
        }));

        toast({
          title: "Upload Success",
          description:
            "Image uploaded successfully",
        });
      } else {
        toast({
          title: "Upload Failed",
          description: "No image URL returned",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);

      toast({
        title: "Upload Failed",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }


    
async function handleSave() {
  try {

    if (editing) {

      await updateDoc(
        doc(db, "gallery", editing.id),
        {
          title: form.title,
          description: form.description,
          category: form.category,
          imageUrl: form.imageUrl,
          visible: form.visible,
          sortOrder: form.sortOrder,
        }
      );

      toast({
        title: "Updated Successfully",
      });

    } else {

      await addDoc(
        collection(db, "gallery"),
        {
          title: form.title,
          description: form.description,
          category: form.category,
          imageUrl: form.imageUrl,
          visible: form.visible,
          sortOrder: form.sortOrder,
          createdAt: Date.now(),
        }
      );

      toast({
        title: "Saved Successfully",
      });
    }

    await loadGallery();

    setOpen(false);

    setEditing(null);

    setForm(emptyForm());

  } catch (error) {

    console.log(error);

    toast({
      title: "Save failed",
      variant: "destructive",
    });
  }
}




  async function handleDelete(id: string) {

  if (!confirm("Delete this image?"))
    return;

  try {

    await deleteDoc(
      doc(db, "gallery", id)
    );

    toast({
      title: "Deleted Successfully",
    });

    await loadGallery();

  } catch (error) {

    console.log(error);

    toast({
      title: "Delete failed",
      variant: "destructive",
    });
  }
}

 
    const safeItems = galleryItems;



  const filtered =
    filterCat === "All"
      ? safeItems
      : safeItems.filter(
          (i) =>
            String(i.category || "").trim().toLowerCase() ===
            filterCat.trim().toLowerCase()
        );

  return (
    <div data-testid="admin-gallery">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-serif font-bold text-white">
          Gallery
        </h1>

        <Button
          onClick={openCreate}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >
          <Plus size={15} className="mr-1" />
          Add Image
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() =>
              setFilterCat(cat)
            }
            className={`px-3 py-1 text-xs rounded-sm border ${
              filterCat === cat
                ? "bg-[#C9A84C] text-black border-transparent"
                : "border-border text-muted-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-muted-foreground text-sm">
          Loading...
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <Image
                size={32}
                className="mx-auto mb-3 opacity-30"
              />

              <p className="text-sm">
                No images yet.
              </p>
            </div>
          )}

          {filtered.map((item) => (
            <div
              key={item.id}
              className="group relative bg-card border border-border rounded-sm overflow-hidden aspect-square"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/70 transition-colors flex flex-col justify-end p-2">
                <div className="translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <div className="text-xs font-semibold text-white mb-1">
                    {item.title}
                  </div>

                  <div className="text-xs text-white/60 mb-2">
                    {item.category}
                  </div>

                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        openEdit(item)
                      }
                    >
                      <Pencil size={11} />
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        handleDelete(item.id)
                      }
                    >
                      <Trash2
                        size={11}
                        className="text-red-400"
                      />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white font-serif">
              {editing
                ? "Edit Image"
                : "Add Image"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label>Title *</Label>

              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    title: e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <Label>Description</Label>

              <Input
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    description:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <Label>Category *</Label>

              <Input
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <Label>Image *</Label>

              <div className="mt-1 flex gap-2">
                <Input
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      imageUrl:
                        e.target.value,
                    }))
                  }
                  placeholder="Upload image from device or paste direct URL"
                  className="flex-1"
                />

                <input
                  type="file"
                  id="gallery-upload"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file =
                      e.target.files?.[0];

                    if (!file) return;

                    await uploadImage(file);
                  }}
                />

                <label htmlFor="gallery-upload">
                  <div className="h-10 px-4 border border-border rounded-md flex items-center cursor-pointer bg-background hover:bg-accent">
                    <Upload
                      size={14}
                      className="mr-2"
                    />

                    {uploading
                      ? "Uploading..."
                      : "Upload"}
                  </div>
                </label>
              </div>

              {form.imageUrl && isDirectImageUrl(form.imageUrl) && (
                <img
                  src={form.imageUrl}
                  alt="preview"
                  className="mt-2 h-40 w-full object-cover rounded-sm"
                />
              )}

              {form.imageUrl && !isDirectImageUrl(form.imageUrl) && (
                <div className="mt-2 rounded-md border border-yellow-400/50 bg-yellow-500/10 p-3 text-sm text-yellow-100">
                  Please use a direct image URL (for example from Cloudinary's delivered asset URL). Dashboard or console links like <span className="font-mono">console.cloudinary.com</span> will not display correctly.
                </div>
              )}
            </div>

            <div>
              <Label>Sort Order</Label>

              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    sortOrder:
                      parseInt(
                        e.target.value
                      ) || 0,
                  }))
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={form.visible}
                onCheckedChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    visible: v,
                  }))
                }
              />

              <Label>Visible</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSave}
              disabled={
                !form.title ||
                !form.imageUrl ||
                !isDirectImageUrl(form.imageUrl) ||
                !form.category ||
                uploading
              }
              className="bg-[#C9A84C] text-black"
            >
              {editing
                ? "Update"
                : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}