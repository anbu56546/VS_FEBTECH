import { useEffect, useState } from "react";

import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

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
  Layers,
} from "lucide-react";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

type SlideFormData = {
  title: string;
  subtitle: string;
  label: string;
  imageUrl: string;
  visible: boolean;
  sortOrder: number;
};

function emptyForm(): SlideFormData {
  return {
    title: "",
    subtitle: "",
    label: "",
    imageUrl: "",
    visible: true,
    sortOrder: 0,
  };
}

export default function SlidesPage() {

  const { toast } = useToast();

  const [slides, setSlides] =
    useState<any[]>([]);

  const [open, setOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<any | null>(null);

  const [form, setForm] =
    useState<SlideFormData>(emptyForm());

  const [uploading, setUploading] =
    useState(false);

  const isLoading = false;

  useEffect(() => {
    loadSlides();
  }, []);

  async function loadSlides() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, "slides")
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {
        data.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      setSlides(data);

    } catch (error) {
      console.log(error);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(s: any) {

    setEditing(s);

    setForm({
      title: s.title,
      subtitle: s.subtitle ?? "",
      label: s.label,
      imageUrl: s.imageUrl ?? "",
      visible: s.visible,
      sortOrder: s.sortOrder,
    });

    setOpen(true);
  }

async function uploadImageToCloudinary(
  file: File
) {

  const formData =
    new FormData();

  formData.append(
    "file",
    file
  );

  formData.append(
    "upload_preset",
    "vsfabtech"
  );

  const response =
    await fetch(
      "https://api.cloudinary.com/v1_1/dxvzbxwws/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

  const data =
    await response.json();

  console.log(data);

  return data.secure_url;
}

async function uploadImage(
  file: File
) {

  try {

    setUploading(true);

    const uploadedUrl =
      await uploadImageToCloudinary(
        file
      );

    console.log(
      uploadedUrl
    );

    setForm((prev) => ({
      ...prev,
      imageUrl:
        uploadedUrl,
    }));

    toast({
      title:
        "Upload Success",
    });

  } catch (error) {

    console.log(error);

    toast({
      title:
        "Upload Failed",
      variant:
        "destructive",
    });

  } finally {

    setUploading(false);
  }
}


  async function handleSave() {

    try {

      if (editing) {

        await updateDoc(
          doc(db, "slides", editing.id),
          {
            title: form.title,
            subtitle: form.subtitle,
            label: form.label,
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
          collection(db, "slides"),
          {
            title: form.title,
            subtitle: form.subtitle,
            label: form.label,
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

      await loadSlides();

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

    if (!confirm("Delete this slide?"))
      return;

    try {

      await deleteDoc(
        doc(db, "slides", id)
      );

      toast({
        title: "Deleted Successfully",
      });

      await loadSlides();

    } catch (error) {

      console.log(error);

      toast({
        title: "Delete failed",
        variant: "destructive",
      });
    }
  }

  return (
    <div data-testid="admin-slides">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          Hero Slides
        </h1>

        <Button
          onClick={openCreate}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >
          <Plus size={15} className="mr-1" />
          Add Slide
        </Button>
      </div>

      {isLoading ? (

        <div className="text-muted-foreground text-sm">
          Loading...
        </div>

      ) : (

        <div className="space-y-3">

          {slides.length === 0 && (

            <div className="text-center py-16 text-muted-foreground">

              <Layers
                size={32}
                className="mx-auto mb-3 opacity-30"
              />

              <p className="text-sm">
                No slides yet.
              </p>
            </div>
          )}

          {slides.map((slide) => (

            <div
              key={slide.id}
              className="bg-card border border-border rounded-sm p-4 flex items-center gap-4"
            >

              {slide.imageUrl ? (

                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="w-20 h-14 object-cover rounded-sm flex-shrink-0"
                />

              ) : (

                <div className="w-20 h-14 bg-muted rounded-sm flex-shrink-0 flex items-center justify-center text-muted-foreground">
                  <Layers size={18} />
                </div>
              )}

              <div className="flex-1 min-w-0">

                <div className="text-sm font-semibold text-white">
                  {slide.title}
                </div>

                <div className="text-xs text-muted-foreground mt-0.5">
                  {slide.label}
                </div>

              </div>

              <div className="flex gap-2">

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    openEdit(slide)
                  }
                >
                  <Pencil size={14} />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    handleDelete(slide.id)
                  }
                >
                  <Trash2
                    size={14}
                    className="text-destructive"
                  />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >

        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">

          <DialogHeader>

            <DialogTitle className="text-white font-serif">
              {editing
                ? "Edit Slide"
                : "Add Slide"}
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
              <Label>Label *</Label>

              <Input
                value={form.label}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    label: e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <Label>Subtitle</Label>

              <Input
                value={form.subtitle}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    subtitle: e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>Image</Label>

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
                  placeholder="Image URL"
                  className="flex-1"
                />

                <div>

                  <input
                    id="slide-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {

                      const f =
                        e.target.files?.[0];

                      if (f) {
                        uploadImage(f);
                      }
                    }}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploading}
                    onClick={() => {
                      document
                        .getElementById(
                          "slide-upload"
                        )
                        ?.click();
                    }}
                  >

                    <Upload
                      size={13}
                      className="mr-1"
                    />

                    {uploading
                      ? "Uploading..."
                      : "Upload"}

                  </Button>
                </div>
              </div>

              {form.imageUrl && (

                <img
                  src={form.imageUrl}
                  alt="preview"
                  className="mt-2 h-28 w-full object-cover rounded-sm"
                />
              )}
            </div>

            <div>

              <Label>
                Sort Order
              </Label>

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

              <Label>
                Visible
              </Label>

            </div>
          </div>

          <DialogFooter>

            <Button
              variant="ghost"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={handleSave}
              disabled={
                !form.title ||
                !form.label
              }
              className="bg-[#C9A84C] text-black"
            >
              Save
            </Button>

          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

