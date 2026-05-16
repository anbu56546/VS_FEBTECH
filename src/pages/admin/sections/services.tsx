import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Upload, Briefcase } from "lucide-react";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { useEffect, useState } from "react";

type ServiceForm = { name: string; description: string; priceLabel: string; imageUrl: string; icon: string; features: string; visible: boolean; featured: boolean; sortOrder: number };
function emptyForm(): ServiceForm { return { name: "", description: "", priceLabel: "", imageUrl: "", icon: "", features: "", visible: true, featured: false, sortOrder: 0 }; }

export default function ServicesPage() {
  const [services, setServices] =
  useState<any[]>([]);
const isLoading = false;
  // const create = useCreateService();
  // const update = useUpdateService();
  // const del = useDeleteService();
  // const qc = useQueryClient();
  const [editing, setEditing] =useState<any | null>(null);
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ServiceForm>(emptyForm());
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
  loadServices();
}, []);

async function loadServices() {

  try {

    const querySnapshot =
      await getDocs(
        collection(db, "services")
      );

    const data: any[] = [];

    querySnapshot.forEach((doc) => {
      data.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    setServices(data);

  } catch (error) {
    console.log(error);
  }
}

  function openCreate() { setEditing(null); setForm(emptyForm()); setOpen(true); }
  function openEdit(s: any) {
    setEditing(s);
    setForm({ name: s.name, description: s.description, priceLabel: s.priceLabel ?? "", imageUrl: s.imageUrl ?? "", icon: s.icon ?? "", features: s.features ?? "", visible: s.visible, featured: s.featured ?? false, sortOrder: s.sortOrder });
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

    if (data.secure_url) {
      setForm((prev) => ({
        ...prev,
        imageUrl: data.secure_url,
      }));

      toast({
        title: "Upload Success",
      });
    }

  } catch (error) {

    console.log(error);

    toast({
      title: "Upload failed",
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
        doc(db, "services", editing.id),
        {
          name: form.name,
          description: form.description,
          priceLabel: form.priceLabel,
          imageUrl: form.imageUrl,
          icon: form.icon,
          features: form.features,
          visible: form.visible,
          featured: form.featured,
          sortOrder: form.sortOrder,
        }
      );

      toast({
        title: "Updated Successfully",
      });

    } else {

      await addDoc(
        collection(db, "services"),
        {
          name: form.name,
          description: form.description,
          priceLabel: form.priceLabel,
          imageUrl: form.imageUrl,
          icon: form.icon,
          features: form.features,
          visible: form.visible,
          featured: form.featured,
          sortOrder: form.sortOrder,
          createdAt: Date.now(),
        }
      );

      toast({
        title: "Saved Successfully",
      });
    }

    await loadServices();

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

  if (!confirm("Delete this service?"))
    return;

  try {

    await deleteDoc(
      doc(db, "services", id)
    );

    toast({
      title: "Deleted Successfully",
    });

    await loadServices();

  } catch (error) {

    console.log(error);

    toast({
      title: "Delete failed",
      variant: "destructive",
    });
  }
}

  return (
    <div data-testid="admin-services">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-white">Services</h1>
        <Button onClick={openCreate} className="bg-[#C9A84C] text-black hover:opacity-90" data-testid="button-add-service"><Plus size={15} className="mr-1" /> Add Service</Button>
      </div>
      {isLoading ? <div className="text-muted-foreground text-sm">Loading...</div> : (
        <div className="space-y-3">
          {(Array.isArray(services) ? services : []).length === 0 && <div className="text-center py-16 text-muted-foreground"><Briefcase size={32} className="mx-auto mb-3 opacity-30" /><p className="text-sm">No services yet.</p></div>}
          {(Array.isArray(services) ? services : []).map((svc) => (
            <div key={svc.id} className="bg-card border border-border rounded-sm p-4 flex items-center gap-4" data-testid={`service-${svc.id}`}>
              {svc.imageUrl ? <img src={svc.imageUrl} alt={svc.name} className="w-20 h-14 object-cover rounded-sm flex-shrink-0" /> : <div className="w-20 h-14 bg-muted rounded-sm flex-shrink-0 flex items-center justify-center"><Briefcase size={18} className="text-muted-foreground" /></div>}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white">{svc.name} {svc.featured && <span className="ml-2 text-xs text-[#C9A84C]">Featured</span>}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{svc.description}</div>
                {svc.priceLabel && <div className="text-xs text-[#C9A84C] mt-0.5">{svc.priceLabel}</div>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => openEdit(svc)} data-testid={`button-edit-service-${svc.id}`}><Pencil size={14} /></Button>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(svc.id)} data-testid={`button-delete-service-${svc.id}`}><Trash2 size={14} className="text-destructive" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-service">
          <DialogHeader><DialogTitle className="text-white font-serif">{editing ? "Edit Service" : "Add Service"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className="text-muted-foreground text-sm">Name *</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 bg-background border-border" data-testid="input-service-name" /></div>
            <div><Label className="text-muted-foreground text-sm">Description *</Label><Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="mt-1 bg-background border-border resize-none" data-testid="input-service-desc" /></div>
            <div><Label className="text-muted-foreground text-sm">Price Label</Label><Input value={form.priceLabel} onChange={(e) => setForm((f) => ({ ...f, priceLabel: e.target.value }))} placeholder="e.g. Starting ₹45,000" className="mt-1 bg-background border-border" data-testid="input-service-price" /></div>
            <div><Label className="text-muted-foreground text-sm">Features (comma-separated)</Label><Input value={form.features} onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))} placeholder="Feature 1,Feature 2,Feature 3" className="mt-1 bg-background border-border" data-testid="input-service-features" /></div>
            <div>
              <Label className="text-muted-foreground text-sm">Image</Label>
              <div className="mt-1 flex gap-2">
                <Input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="Image URL or upload" className="bg-background border-border flex-1" data-testid="input-service-image" />
                <div>
  <input
    id="service-upload"
    type="file"
    accept="image/*"
    className="hidden"
    onChange={(e) => {
      const f = e.target.files?.[0];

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
        .getElementById("service-upload")
        ?.click();
    }}
  >
    <Upload size={13} className="mr-1" />

    {uploading ? "Uploading..." : "Upload"}
  </Button>
</div>
              </div>
              {form.imageUrl && <img src={form.imageUrl} alt="preview" className="mt-2 h-24 w-full object-cover rounded-sm" />}
            </div>
            <div><Label className="text-muted-foreground text-sm">Sort Order</Label><Input type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} className="mt-1 bg-background border-border" data-testid="input-service-order" /></div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.visible} onCheckedChange={(v) => setForm((f) => ({ ...f, visible: v }))} data-testid="switch-service-visible" /><Label className="text-muted-foreground text-sm">Visible</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))} data-testid="switch-service-featured" /><Label className="text-muted-foreground text-sm">Featured</Label></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.description} className="bg-[#C9A84C] text-black hover:opacity-90" data-testid="button-save-service">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
