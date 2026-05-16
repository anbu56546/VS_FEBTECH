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
  DollarSign,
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

type PricingForm = {
  name: string;
  description: string;
  priceBasic: string;
  pricePremium: string;
  priceLuxury: string;
  priceUnit: string;
  features: string;
  featured: boolean;
  badge: string;
  visible: boolean;
  sortOrder: number;
};

function emptyForm(): PricingForm {
  return {
    name: "",
    description: "",
    priceBasic: "",
    pricePremium: "",
    priceLuxury: "",
    priceUnit: "per sq.ft",
    features: "",
    featured: false,
    badge: "",
    visible: true,
    sortOrder: 0,
  };
}

export default function PricingPage() {

  const { toast } = useToast();

  const [plans, setPlans] =
    useState<any[]>([]);

  const [open, setOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<any | null>(null);

  const [form, setForm] =
    useState<PricingForm>(
      emptyForm()
    );

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, "pricing")
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {

        data.push({
          id: doc.id,
          ...doc.data(),
        });

      });

      setPlans(data);

    } catch (error) {

      console.log(error);
    }
  }

  function openCreate() {

    setEditing(null);

    setForm(emptyForm());

    setOpen(true);
  }

  function openEdit(plan: any) {

    setEditing(plan);

    setForm({
      name: plan.name,
      description:
        plan.description ?? "",
      priceBasic:
        plan.priceBasic ?? "",
      pricePremium:
        plan.pricePremium ?? "",
      priceLuxury:
        plan.priceLuxury ?? "",
      priceUnit:
        plan.priceUnit ??
        "per sq.ft",
      features:
        plan.features ?? "",
      featured:
        plan.featured ?? false,
      badge:
        plan.badge ?? "",
      visible:
        plan.visible ?? true,
      sortOrder:
        plan.sortOrder ?? 0,
    });

    setOpen(true);
  }

  async function handleSave() {

    try {

      if (editing) {

        await updateDoc(
          doc(
            db,
            "pricing",
            editing.id
          ),
          {
            name: form.name,
            description:
              form.description,
            priceBasic:
              form.priceBasic,
            pricePremium:
              form.pricePremium,
            priceLuxury:
              form.priceLuxury,
            priceUnit:
              form.priceUnit,
            features:
              form.features,
            featured:
              form.featured,
            badge:
              form.badge,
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
            "pricing"
          ),
          {
            name: form.name,
            description:
              form.description,
            priceBasic:
              form.priceBasic,
            pricePremium:
              form.pricePremium,
            priceLuxury:
              form.priceLuxury,
            priceUnit:
              form.priceUnit,
            features:
              form.features,
            featured:
              form.featured,
            badge:
              form.badge,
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

      await loadPlans();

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
        "Delete this pricing plan?"
      )
    )
      return;

    try {

      await deleteDoc(
        doc(
          db,
          "pricing",
          id
        )
      );

      toast({
        title:
          "Deleted Successfully",
      });

      await loadPlans();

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
    <div data-testid="admin-pricing">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          Pricing
        </h1>

        <Button
          onClick={openCreate}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >
          <Plus
            size={15}
            className="mr-1"
          />
          Add Plan
        </Button>
      </div>

      <div className="space-y-3">

        {plans.length === 0 && (

          <div className="text-center py-16 text-muted-foreground">

            <DollarSign
              size={32}
              className="mx-auto mb-3 opacity-30"
            />

            <p className="text-sm">
              No pricing plans yet.
            </p>
          </div>
        )}

        {(Array.isArray(plans)
          ? plans
          : []
        ).map((plan) => (

          <div
            key={plan.id}
            className="bg-card border border-border rounded-sm p-4 flex items-center gap-4"
          >

            <div className="flex-1 min-w-0">

              <div className="text-sm font-semibold text-white">

                {plan.name}

                {plan.featured && (
                  <span className="ml-2 text-xs text-[#C9A84C]">
                    Featured
                  </span>
                )}

                {plan.badge && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    · {plan.badge}
                  </span>
                )}
              </div>

              {plan.description && (

                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {plan.description}
                </div>
              )}

              {plan.priceBasic && (

                <div className="text-xs text-[#C9A84C] mt-0.5">
                  From {plan.priceBasic}{" "}
                  {plan.priceUnit}
                </div>
              )}
            </div>

            <div className="flex gap-2">

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  openEdit(plan)
                }
              >
                <Pencil size={14} />
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  handleDelete(
                    plan.id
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

        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">

          <DialogHeader>

            <DialogTitle className="text-white font-serif">

              {editing
                ? "Edit Pricing Plan"
                : "Add Pricing Plan"}

            </DialogTitle>

          </DialogHeader>

          <div className="space-y-4 py-2">

            <div>

              <Label>
                Name *
              </Label>

              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Description
              </Label>

              <Textarea
                rows={2}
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

            <div className="grid grid-cols-3 gap-3">

              <div>

                <Label>
                  Basic Price
                </Label>

                <Input
                  value={
                    form.priceBasic
                  }
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      priceBasic:
                        e.target.value,
                    }))
                  }
                  placeholder="₹700"
                />
              </div>

              <div>

                <Label>
                  Premium
                </Label>

                <Input
                  value={
                    form.pricePremium
                  }
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      pricePremium:
                        e.target.value,
                    }))
                  }
                  placeholder="₹1000"
                />
              </div>

              <div>

                <Label>
                  Luxury
                </Label>

                <Input
                  value={
                    form.priceLuxury
                  }
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      priceLuxury:
                        e.target.value,
                    }))
                  }
                  placeholder="₹1500"
                />
              </div>
            </div>

            <div>

              <Label>
                Price Unit
              </Label>

              <Input
                value={form.priceUnit}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    priceUnit:
                      e.target.value,
                  }))
                }
              />
            </div>

            <div>

              <Label>
                Features
              </Label>

              <Input
                value={form.features}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    features:
                      e.target.value,
                  }))
                }
                placeholder="Feature1, Feature2"
              />
            </div>

            <div>

              <Label>
                Badge
              </Label>

              <Input
                value={form.badge}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    badge:
                      e.target.value,
                  }))
                }
                placeholder="Most Popular"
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

            <div className="flex gap-6">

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

              <div className="flex items-center gap-2">

                <Switch
                  checked={
                    form.featured
                  }
                  onCheckedChange={(
                    v
                  ) =>
                    setForm((f) => ({
                      ...f,
                      featured: v,
                    }))
                  }
                />

                <Label>
                  Featured
                </Label>
              </div>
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
              disabled={!form.name}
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