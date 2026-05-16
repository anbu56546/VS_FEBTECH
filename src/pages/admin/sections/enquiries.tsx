import { useEffect, useState } from "react";

import { useToast } from "@/hooks/use-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Mail,
  Trash2,
  CheckCheck,
  Phone,
} from "lucide-react";

import { format } from "date-fns";

import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export default function EnquiriesPage() {

  const { toast } = useToast();

  const [enquiries, setEnquiries] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadEnquiries();
  }, []);

  async function loadEnquiries() {

    try {

      const querySnapshot =
        await getDocs(
          collection(db, "enquiries")
        );

      const data: any[] = [];

      querySnapshot.forEach((doc) => {

        data.push({
          id: doc.id,
          ...doc.data(),
        });

      });

      setEnquiries(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);
    }
  }

  async function handleMarkRead(
    id: string
  ) {

    try {

      await updateDoc(
        doc(
          db,
          "enquiries",
          id
        ),
        {
          isRead: true,
        }
      );

      toast({
        title:
          "Marked as read",
      });

      await loadEnquiries();

    } catch (error) {

      console.log(error);

      toast({
        title:
          "Update failed",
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
        "Delete this enquiry?"
      )
    )
      return;

    try {

      await deleteDoc(
        doc(
          db,
          "enquiries",
          id
        )
      );

      toast({
        title:
          "Deleted Successfully",
      });

      await loadEnquiries();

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

  const total =
    enquiries.length;

  const unread =
    enquiries.filter(
      (e) => !e.isRead
    ).length;

  return (

    <div data-testid="admin-enquiries">

      <div className="flex items-center justify-between mb-6">

        <h1 className="text-2xl font-serif font-bold text-white">
          Enquiries
        </h1>

        <div className="flex gap-3">

          <div className="bg-card border border-border rounded-sm px-3 py-1 text-sm">

            <span className="text-muted-foreground">
              Total:
            </span>

            <span className="text-white font-semibold ml-1">
              {total}
            </span>

          </div>

          <div className="bg-card border border-[#C9A84C]/40 rounded-sm px-3 py-1 text-sm">

            <span className="text-muted-foreground">
              Unread:
            </span>

            <span className="text-[#C9A84C] font-semibold ml-1">
              {unread}
            </span>

          </div>
        </div>
      </div>

      {loading ? (

        <div className="text-muted-foreground text-sm">
          Loading...
        </div>

      ) : enquiries.length === 0 ? (

        <div className="text-center py-16 text-muted-foreground">

          <Mail
            size={32}
            className="mx-auto mb-3 opacity-30"
          />

          <p className="text-sm">
            No enquiries yet.
          </p>

        </div>

      ) : (

        <div className="space-y-3">

          {(Array.isArray(enquiries)
            ? enquiries
            : []
          ).map((enq) => (

            <div
              key={enq.id}
              className={`bg-card border rounded-sm p-4 ${
                !enq.isRead
                  ? "border-[#C9A84C]/30"
                  : "border-border"
              }`}
            >

              <div className="flex items-start justify-between gap-4">

                <div className="flex-1 min-w-0">

                  <div className="flex items-center gap-2 mb-1 flex-wrap">

                    <span className="text-sm font-semibold text-white">
                      {enq.name}
                    </span>

                    {!enq.isRead && (

                      <Badge className="text-xs bg-[#C9A84C]/20 text-[#C9A84C] border-[#C9A84C]/30">

                        New

                      </Badge>
                    )}

                    {enq.service && (

                      <Badge
                        variant="outline"
                        className="text-xs"
                      >

                        {enq.service}

                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2 flex-wrap">

                    <span className="flex items-center gap-1">

                      <Phone size={11} />

                      {enq.phone}

                    </span>

                    {enq.email && (

                      <span className="flex items-center gap-1">

                        <Mail size={11} />

                        {enq.email}

                      </span>
                    )}

                    <span>

                      {enq.createdAt
                        ? format(
                            new Date(
                              enq.createdAt
                            ),
                            "dd MMM yyyy, h:mm a"
                          )
                        : "No Date"}

                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">

                    {enq.message}

                  </p>
                </div>

                <div className="flex gap-2 flex-shrink-0">

                  {!enq.isRead && (

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        handleMarkRead(
                          enq.id
                        )
                      }
                    >

                      <CheckCheck
                        size={14}
                        className="text-[#C9A84C]"
                      />

                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      handleDelete(
                        enq.id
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}