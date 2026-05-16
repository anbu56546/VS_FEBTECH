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
  HelpCircle,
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

type FaqForm = {
  question: string;
  answer: string;
  visible: boolean;
  sortOrder: number;
};

function emptyForm(): FaqForm {
  return {
    question: "",
    answer: "",
    visible: true,
    sortOrder: 0,
  };
}

export default function FaqsPage() {

  const { toast } = useToast();

  const [faqs, setFaqs] =
    useState<any[]>([]);

  const [open, setOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<any | null>(null);

  const [form, setForm] =
    useState<FaqForm>(
      emptyForm()
    );

  useEffect(() => {
    loadFaqs();
  }, []);

  async function loadFaqs() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, "faqs")
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {

        data.push({
          id: doc.id,
          ...doc.data(),
        });

      });

      setFaqs(data);

    } catch (error) {

      console.log(error);
    }
  }

  function openCreate() {

    setEditing(null);

    setForm(emptyForm());

    setOpen(true);
  }

  function openEdit(faq: any) {

    setEditing(faq);

    setForm({
      question:
        faq.question ?? "",
      answer:
        faq.answer ?? "",
      visible:
        faq.visible ?? true,
      sortOrder:
        faq.sortOrder ?? 0,
    });

    setOpen(true);
  }

  async function handleSave() {

    try {

      if (editing) {

        await updateDoc(
          doc(
            db,
            "faqs",
            editing.id
          ),
          {
            question:
              form.question,
            answer:
              form.answer,
            visible:
              form.visible,
            sortOrder:
              form.sortOrder,
          }
        );

        toast({
          title:
            "Updated Successfully",
        });

      } else {

        await addDoc(
          collection(
            db,
            "faqs"
          ),
          {
            question:
              form.question,
            answer:
              form.answer,
            visible:
              form.visible,
            sortOrder:
              form.sortOrder,
            createdAt:
              Date.now(),
          }
        );

        toast({
          title:
            "Saved Successfully",
        });
      }

      await loadFaqs();

      setOpen(false);

      setEditing(null);

      setForm(emptyForm());

    } catch (error) {

      console.log(error);

      toast({
        title: "Save failed",
        variant:
          "destructive",
      });
    }
  }

  async function handleDelete(
    id: string
  ) {

    if (
      !confirm(
        "Delete this FAQ?"
      )
    )
      return;

    try {

      await deleteDoc(
        doc(
          db,
          "faqs",
          id
        )
      );

      toast({
        title:
          "Deleted Successfully",
      });

      await loadFaqs();

    } catch (error) {

      console.log(error);

      toast({
        title:
          "Delete failed",
        variant:
          "destructive",
      });
    }
  }

  return (
    <div data-testid="admin-faqs">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          FAQs
        </h1>

        <Button
          onClick={openCreate}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >
          <Plus
            size={15}
            className="mr-1"
          />
          Add FAQ
        </Button>
      </div>

      <div className="space-y-3">

        {faqs.length === 0 && (

          <div className="text-center py-16 text-muted-foreground">

            <HelpCircle
              size={32}
              className="mx-auto mb-3 opacity-30"
            />

            <p className="text-sm">
              No FAQs yet.
            </p>
          </div>
        )}

        {(Array.isArray(faqs)
          ? faqs
          : []
        ).map((faq) => (

          <div
            key={faq.id}
            className="bg-card border border-border rounded-sm p-4 flex items-start gap-4"
          >

            <div className="flex-1 min-w-0">

              <div className="text-sm font-semibold text-white mb-1">
                {faq.question}
              </div>

              <div className="text-xs text-muted-foreground line-clamp-2">
                {faq.answer}
              </div>

              {!faq.visible && (

                <span className="text-xs text-muted-foreground mt-1 block">
                  Hidden
                </span>
              )}
            </div>

            <div className="flex gap-2">

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  openEdit(faq)
                }
              >
                <Pencil size={14} />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  handleDelete(
                    faq.id
                  )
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

        <DialogContent className="bg-card border-border max-w-lg">

          <DialogHeader>

            <DialogTitle className="text-white font-serif">

              {editing
                ? "Edit FAQ"
                : "Add FAQ"}

            </DialogTitle>

          </DialogHeader>

          <div className="space-y-4 py-2">

            <div>

              <Label>
                Question *
              </Label>

              <Input
                value={
                  form.question
                }
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    question:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Answer *
              </Label>

              <Textarea
                rows={4}
                value={form.answer}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    answer:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Sort Order
              </Label>

              <Input
                type="number"
                value={
                  form.sortOrder
                }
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
                checked={
                  form.visible
                }
                onCheckedChange={(
                  v
                ) =>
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
                !form.question ||
                !form.answer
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