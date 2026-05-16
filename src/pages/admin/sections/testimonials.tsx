import { useEffect, useState } from "react";

import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Star,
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

type TestimonialForm = {
  author: string;
  role: string;
  text: string;
  rating: number;
  avatarUrl: string;
  visible: boolean;
  sortOrder: number;
};

function emptyForm(): TestimonialForm {
  return {
    author: "",
    role: "",
    text: "",
    rating: 5,
    avatarUrl: "",
    visible: true,
    sortOrder: 0,
  };
}

export default function TestimonialsPage() {

  const { toast } = useToast();

  const [testimonials, setTestimonials] =
    useState<any[]>([]);

  const [open, setOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<any | null>(null);

  const [form, setForm] =
    useState<TestimonialForm>(
      emptyForm()
    );

  useEffect(() => {
    loadTestimonials();
  }, []);

  async function loadTestimonials() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, "testimonials")
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {

        data.push({
          id: doc.id,
          ...doc.data(),
        });

      });

      setTestimonials(data);

    } catch (error) {

      console.log(error);
    }
  }

  function openCreate() {

    setEditing(null);

    setForm(emptyForm());

    setOpen(true);
  }

  function openEdit(t: any) {

    setEditing(t);

    setForm({
      author: t.author,
      role: t.role ?? "",
      text: t.text,
      rating: t.rating,
      avatarUrl: t.avatarUrl ?? "",
      visible: t.visible,
      sortOrder: t.sortOrder ?? 0,
    });

    setOpen(true);
  }

  async function handleSave() {

    try {

      if (editing) {

        await updateDoc(
          doc(
            db,
            "testimonials",
            editing.id
          ),
          {
            author: form.author,
            role: form.role,
            text: form.text,
            rating: form.rating,
            avatarUrl: form.avatarUrl,
            visible: form.visible,
            sortOrder: form.sortOrder,
          }
        );

        toast({
          title: "Updated Successfully",
        });

      } else {

        await addDoc(
          collection(
            db,
            "testimonials"
          ),
          {
            author: form.author,
            role: form.role,
            text: form.text,
            rating: form.rating,
            avatarUrl: form.avatarUrl,
            visible: form.visible,
            sortOrder: form.sortOrder,
            createdAt: Date.now(),
          }
        );

        toast({
          title: "Saved Successfully",
        });
      }

      await loadTestimonials();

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

    if (
      !confirm(
        "Delete this testimonial?"
      )
    )
      return;

    try {

      await deleteDoc(
        doc(
          db,
          "testimonials",
          id
        )
      );

      toast({
        title: "Deleted Successfully",
      });

      await loadTestimonials();

    } catch (error) {

      console.log(error);

      toast({
        title: "Delete failed",
        variant: "destructive",
      });
    }
  }

  return (
    <div data-testid="admin-testimonials">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          Testimonials
        </h1>

        <Button
          onClick={openCreate}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >
          <Plus
            size={15}
            className="mr-1"
          />
          Add Testimonial
        </Button>
      </div>

      <div className="space-y-3">

        {testimonials.length === 0 && (

          <div className="text-center py-16 text-muted-foreground">

            <Star
              size={32}
              className="mx-auto mb-3 opacity-30"
            />

            <p className="text-sm">
              No testimonials yet.
            </p>

          </div>
        )}

        {(Array.isArray(testimonials)
          ? testimonials
          : []
        ).map((t) => (

          <div
            key={t.id}
            className="bg-card border border-border rounded-sm p-4 flex items-start gap-4"
          >

            <div className="w-9 h-9 rounded-full bg-[#C9A84C] flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
              {t.author?.[0]}
            </div>

            <div className="flex-1 min-w-0">

              <div className="text-sm font-semibold text-white">
                {t.author}
              </div>

              {t.role && (

                <div className="text-xs text-muted-foreground">
                  {t.role}
                </div>
              )}

              <div className="flex gap-0.5 my-1">

                {Array.from({
                  length: t.rating || 5,
                }).map((_, i) => (

                  <Star
                    key={i}
                    size={11}
                    className="fill-[#C9A84C] text-[#C9A84C]"
                  />
                ))}
              </div>

              <p className="text-xs text-muted-foreground italic line-clamp-2">
                "{t.text}"
              </p>
            </div>

            <div className="flex gap-2">

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  openEdit(t)
                }
              >
                <Pencil size={14} />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  handleDelete(t.id)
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

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >

        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">

          <DialogHeader>

            <DialogTitle className="text-white font-serif">

              {editing
                ? "Edit Testimonial"
                : "Add Testimonial"}

            </DialogTitle>

          </DialogHeader>

          <div className="space-y-4 py-2">

            <div>

              <Label>
                Author Name *
              </Label>

              <Input
                value={form.author}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    author:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Role / Location
              </Label>

              <Input
                value={form.role}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    role:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Testimonial *
              </Label>

              <Textarea
                rows={3}
                value={form.text}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    text:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Rating
              </Label>

              <div className="flex gap-1 mt-1">

                {[1, 2, 3, 4, 5].map(
                  (r) => (

                    <button
                      key={r}
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          rating: r,
                        }))
                      }
                    >

                      <Star
                        size={20}
                        className={
                          r <= form.rating
                            ? "fill-[#C9A84C] text-[#C9A84C]"
                            : "text-muted-foreground"
                        }
                      />
                    </button>
                  )
                )}
              </div>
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
                !form.author ||
                !form.text
              }
              className="bg-[#C9A84C] text-black hover:opacity-90"
            >
              Save
            </Button>

          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}