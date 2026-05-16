import {
  useState,
  useEffect,
} from "react";

import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import {
  Upload,
  Save,
} from "lucide-react";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export default function SettingsPage() {

  const { toast } = useToast();

  const [loading, setLoading] =
    useState(true);

  const [logoUploading, setLogoUploading] =
    useState(false);

  const [form, setForm] =
    useState<any>({
      companyName: "",
      companyTagline: "",
      companyPhone: "",
      companyEmail: "",
      companyAddress: "",
      companyCity: "",
      companyLogoUrl: "",
      heroBadgeText: "",
      heroTitle: "",
      heroSubtitle: "",
      heroDescription: "",
      heroPrimaryBtn: "",
      heroSecondaryBtn: "",
      whatsappNumber: "",
      instagramUrl: "",
      whatsappFloatVisible: true,
      instagramFloatVisible: true,
      marqueeItems: "",
      emailSmtpHost: "",
      emailSmtpPort: 587,
      emailSmtpUser: "",
      emailSmtpPass: "",
      emailNotifyTo: "",
      aboutStatsVisible: true,
      pricingVisible: true,
      testimonialsVisible: true,
      faqVisible: true,
      ctaVisible: true,
      calculatorVisible: true,
      stats1Label: "Projects Done",
      stats1Value: "150+",
      stats2Label: "Happy Clients",
      stats2Value: "120+",
      stats3Label: "Years Experience",
      stats3Value: "5+",
      stats4Label: "Cities Served",
      stats4Value: "10+",
    });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {

    try {

      const ref =
        doc(
          db,
          "settings",
          "main"
        );

      const snap =
        await getDoc(ref);

      if (snap.exists()) {

        setForm((prev: any) => ({
          ...prev,
          ...snap.data(),
        }));
      }

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  }

  function f(key: string) {

    return (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {

      setForm((prev: any) => ({
        ...prev,
        [key]:
          e.target.value,
      }));
    };
  }

  function toggle(key: string) {

    return (val: boolean) => {

      setForm((prev: any) => ({
        ...prev,
        [key]: val,
      }));
    };
  }

  async function uploadLogo(
    file: File
  ) {

    setLogoUploading(true);

    try {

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

      if (data.secure_url) {

        setForm((prev: any) => ({
          ...prev,
          companyLogoUrl:
            data.secure_url,
        }));

        toast({
          title:
            "Logo uploaded",
        });

      } else {

        toast({
          title:
            "Upload failed",
          variant:
            "destructive",
        });
      }

    } catch (error) {

      console.log(error);

      toast({
        title:
          "Upload failed",
        variant:
          "destructive",
      });

    } finally {

      setLogoUploading(false);
    }
  }

  async function handleSave() {

    try {

      await setDoc(
        doc(
          db,
          "settings",
          "main"
        ),
        form
      );

      toast({
        title:
          "Settings saved!",
      });

    } catch (error) {

      console.log(error);

      toast({
        title:
          "Save failed",
        variant:
          "destructive",
      });
    }
  }

  if (loading) {

    return (
      <div className="text-muted-foreground text-sm">
        Loading...
      </div>
    );
  }

  return (

    <div data-testid="admin-settings">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          Settings
        </h1>

        <Button
          onClick={handleSave}
          className="bg-[#C9A84C] text-black hover:opacity-90"
        >

          <Save
            size={14}
            className="mr-1"
          />

          Save Changes

        </Button>
      </div>

      <Tabs
        defaultValue="company"
        className="space-y-4"
      >

        <TabsList className="bg-card border border-border flex-wrap h-auto gap-1 p-1">

          <TabsTrigger value="company">
            Company
          </TabsTrigger>

          <TabsTrigger value="hero">
            Hero
          </TabsTrigger>

          <TabsTrigger value="social">
            Social
          </TabsTrigger>

          <TabsTrigger value="stats">
            Stats
          </TabsTrigger>

          <TabsTrigger value="sections">
            Sections
          </TabsTrigger>

          <TabsTrigger value="email">
            Email
          </TabsTrigger>

        </TabsList>

        <TabsContent
          value="company"
          className="bg-card border border-border rounded-sm p-5 space-y-4"
        >

          <div className="grid sm:grid-cols-2 gap-4">

            <div>
              <Label>
                Company Name
              </Label>

              <Input
                value={
                  form.companyName
                }
                onChange={f(
                  "companyName"
                )}
              />
            </div>

            <div>
              <Label>
                Tagline
              </Label>

              <Input
                value={
                  form.companyTagline
                }
                onChange={f(
                  "companyTagline"
                )}
              />
            </div>

            <div>
              <Label>
                Phone
              </Label>

              <Input
                value={
                  form.companyPhone
                }
                onChange={f(
                  "companyPhone"
                )}
              />
            </div>

            <div>
              <Label>
                Email
              </Label>

              <Input
                value={
                  form.companyEmail
                }
                onChange={f(
                  "companyEmail"
                )}
              />
            </div>

            <div>
              <Label>
                City
              </Label>

              <Input
                value={
                  form.companyCity
                }
                onChange={f(
                  "companyCity"
                )}
              />
            </div>

            <div>
              <Label>
                Address
              </Label>

              <Input
                value={
                  form.companyAddress
                }
                onChange={f(
                  "companyAddress"
                )}
              />
            </div>
          </div>

          <div>

            <Label>
              Company Logo
            </Label>

            <div className="mt-1 flex gap-2 items-center">

              <Input
                value={
                  form.companyLogoUrl
                }
                onChange={f(
                  "companyLogoUrl"
                )}
                placeholder="Logo URL"
                className="flex-1"
              />

              <div>

                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {

                    const file =
                      e.target.files?.[0];

                    if (file) {

                      uploadLogo(
                        file
                      );
                    }
                  }}
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    logoUploading
                  }
                  onClick={() => {

                    document
                      .getElementById(
                        "logo-upload"
                      )
                      ?.click();
                  }}
                >

                  <Upload
                    size={13}
                    className="mr-1"
                  />

                  {logoUploading
                    ? "Uploading..."
                    : "Upload"}

                </Button>
              </div>
            </div>

            {form.companyLogoUrl && (

              <img
                src={
                  form.companyLogoUrl
                }
                alt="Logo"
                className="mt-2 h-14 object-contain rounded-sm bg-muted px-2"
              />
            )}
          </div>
        </TabsContent>
        {/* HERO TAB */}

<TabsContent
  value="hero"
  className="bg-card border border-border rounded-sm p-5 space-y-4"
>

  <div>
    <Label>Hero Title</Label>

    <Input
      value={form.heroTitle}
      onChange={f("heroTitle")}
    />
  </div>

  <div>
    <Label>Hero Subtitle</Label>

    <Input
      value={form.heroSubtitle}
      onChange={f("heroSubtitle")}
    />
  </div>

  <div>
    <Label>Hero Description</Label>

    <Input
      value={form.heroDescription}
      onChange={f("heroDescription")}
    />
  </div>

  <div>
    <Label>
      Primary Button Text
    </Label>

    <Input
      value={
        form.heroPrimaryBtn
      }
      onChange={f(
        "heroPrimaryBtn"
      )}
      placeholder="Explore Projects"
    />
  </div>

  <div>
    <Label>
      Secondary Button Text
    </Label>

    <Input
      value={
        form.heroSecondaryBtn
      }
      onChange={f(
        "heroSecondaryBtn"
      )}
      placeholder="Contact Us"
    />
  </div>

</TabsContent>

{/* SOCIAL TAB */}

<TabsContent
  value="social"
  className="bg-card border border-border rounded-sm p-5 space-y-6"
>

  {/* WHATSAPP */}

  <div className="border border-border rounded-sm p-4 space-y-4">

    <div className="flex items-center justify-between">

      <h3 className="text-white font-semibold">
        WhatsApp Floating Button
      </h3>

      <Switch
        checked={form.whatsappFloatVisible}
        onCheckedChange={toggle(
          "whatsappFloatVisible"
        )}
      />
    </div>

    <div>

      <Label>
        WhatsApp Number
      </Label>

      <Input
        placeholder="919999999999"
        value={form.whatsappNumber}
        onChange={f(
          "whatsappNumber"
        )}
      />
    </div>

  </div>

  {/* INSTAGRAM */}

  <div className="border border-border rounded-sm p-4 space-y-4">

    <div className="flex items-center justify-between">

      <h3 className="text-white font-semibold">
        Instagram Floating Button
      </h3>

      <Switch
        checked={form.instagramFloatVisible}
        onCheckedChange={toggle(
          "instagramFloatVisible"
        )}
      />
    </div>

    <div>

      <Label>
        Instagram URL
      </Label>

      <Input
        placeholder="https://instagram.com/yourpage"
        value={form.instagramUrl}
        onChange={f(
          "instagramUrl"
        )}
      />
    </div>

  </div>

</TabsContent>

{/* STATS TAB */}

<TabsContent
  value="stats"
  className="bg-card border border-border rounded-sm p-5 space-y-4"
>

  <div className="grid grid-cols-2 gap-4">

    <div>
      <Label>Stat 1 Label</Label>

      <Input
        value={form.stats1Label}
        onChange={f("stats1Label")}
      />
    </div>

    <div>
      <Label>Stat 1 Value</Label>

      <Input
        value={form.stats1Value}
        onChange={f("stats1Value")}
      />
    </div>

    <div>
      <Label>Stat 2 Label</Label>

      <Input
        value={form.stats2Label}
        onChange={f("stats2Label")}
      />
    </div>

    <div>
      <Label>Stat 2 Value</Label>

      <Input
        value={form.stats2Value}
        onChange={f("stats2Value")}
      />
    </div>

  </div>

</TabsContent>

{/* SECTIONS TAB */}

<TabsContent
  value="sections"
  className="bg-card border border-border rounded-sm p-5 space-y-4"
>

  <div className="flex items-center justify-between">

    <Label>Show Pricing</Label>

    <Switch
      checked={form.pricingVisible}
      onCheckedChange={toggle("pricingVisible")}
    />
  </div>

  <div className="flex items-center justify-between">

    <Label>Show Testimonials</Label>

    <Switch
      checked={form.testimonialsVisible}
      onCheckedChange={toggle("testimonialsVisible")}
    />
  </div>

  <div className="flex items-center justify-between">

    <Label>Show FAQ</Label>

    <Switch
      checked={form.faqVisible}
      onCheckedChange={toggle("faqVisible")}
    />
  </div>

</TabsContent>

{/* EMAIL TAB */}

<TabsContent
  value="email"
  className="bg-card border border-border rounded-sm p-5 space-y-4"
>
  <div>
    <Label>SMTP Host</Label>

    <Input
      value={form.emailSmtpHost}
      onChange={f("emailSmtpHost")}
      placeholder="smtp.mailprovider.com"
    />
  </div>

  <div className="grid sm:grid-cols-2 gap-4">
    <div>
      <Label>SMTP Port</Label>

      <Input
        type="number"
        value={form.emailSmtpPort}
        onChange={(e) => {
          setForm((prev: any) => ({
            ...prev,
            emailSmtpPort: Number(e.target.value) || 0,
          }));
        }}
        placeholder="587"
      />
    </div>

    <div>
      <Label>Notification Email</Label>

      <Input
        value={form.emailNotifyTo}
        onChange={f("emailNotifyTo")}
        placeholder="admin@example.com"
      />
    </div>
  </div>

  <div>
    <Label>SMTP Email</Label>

    <Input
      value={form.emailSmtpUser}
      onChange={f("emailSmtpUser")}
      placeholder="smtp-user@example.com"
    />
  </div>

  <div>
    <Label>Email Password</Label>

    <Input
      type="password"
      value={form.emailSmtpPass}
      onChange={f("emailSmtpPass")}
    />
  </div>

</TabsContent>
      </Tabs>
      
    </div>
  );
}