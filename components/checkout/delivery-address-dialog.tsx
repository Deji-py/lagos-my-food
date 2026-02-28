"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, Trash2, Loader2, Check, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  useDeliveryAddresses,
  useDeleteDeliveryAddress,
  useUpdateDeliveryAddress,
  deliveryAddressQueryKeys,
} from "@/features/profile/data/delivery-address.hooks";
import { AddDeliveryAddressDialog } from "./add-delivery-address-dialog";
import { DeliveryAddress } from "@/features/profile/data/delivery-address.types";

interface DeliveryAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedAddressId?: string;
  onSelectAddress: (address: DeliveryAddress) => void;
}

export function DeliveryAddressDialog({
  open,
  onOpenChange,
  selectedAddressId,
  onSelectAddress,
}: DeliveryAddressDialogProps) {
  const queryClient = useQueryClient();
  const [showAddAddressDialog, setShowAddAddressDialog] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: addressesData, isLoading } = useDeliveryAddresses();
  const { mutate: deleteAddress, isPending: isDeleting } =
    useDeleteDeliveryAddress();
  const { mutate: updateAddress } = useUpdateDeliveryAddress(
    editingAddressId || "",
  );

  const addresses = Array.isArray(addressesData) ? addressesData : [];
  const defaultAddress = addresses.find((a) => a.is_default);
  const activeId = selectedAddressId || defaultAddress?.id || "";

  useEffect(() => {
    if (open) {
      queryClient.invalidateQueries({
        queryKey: deliveryAddressQueryKeys.list(),
      });
    }
  }, [open, queryClient]);

  const handleSelectAddress = (address: DeliveryAddress) => {
    onSelectAddress(address);
    onOpenChange(false);
  };

  const handleSetDefault = (addressId: string) => {
    setEditingAddressId(addressId);
    updateAddress({ is_default: true });
  };

  const handleDelete = (addressId: string) => {
    if (!confirm("Delete this address?")) return;
    setDeletingId(addressId);
    deleteAddress(addressId, { onSettled: () => setDeletingId(null) });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md! rounded-2xl p-0 gap-0 overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-5 pt-5 pb-4 border-b border-neutral-100">
            <DialogTitle className="flex items-center gap-2.5 text-base font-semibold text-neutral-900">
              <div className="w-7 h-7 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 text-green-600" />
              </div>
              Delivery Address
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-400 mt-0.5 ml-9">
              Choose where you'd like your order delivered
            </DialogDescription>
          </DialogHeader>

          {/* Body */}
          <div className="px-5 py-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-green-100 border-t-green-500 animate-spin" />
                <p className="text-xs text-neutral-400">Loading addresses…</p>
              </div>
            ) : addresses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-14 h-14 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-neutral-300" />
                </div>
                <p className="text-sm font-semibold text-neutral-700 mb-1">
                  No addresses saved
                </p>
                <p className="text-xs text-neutral-400 mb-5 max-w-[200px]">
                  Add a delivery address to continue with your order
                </p>
                <Button
                  onClick={() => setShowAddAddressDialog(true)}
                  className="gap-2 h-9 text-sm rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Address
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <ScrollArea className="max-h-[360px]! -mx-1 px-1">
                  <div className="space-y-2 pb-1">
                    {addresses.map((address) => {
                      const isSelected = address.id === activeId;
                      const isThisDeleting =
                        deletingId === address.id && isDeleting;

                      return (
                        <button
                          key={address.id}
                          onClick={() => handleSelectAddress(address)}
                          className={`
                            w-full text-left rounded-xl cursor-pointer border px-4 py-3.5 transition-all duration-150 group
                            ${
                              isSelected
                                ? "bg-green-100/60 border-none"
                                : "bg-white border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50/50"
                            }
                          `}
                        >
                          <div className="flex items-start gap-3">
                            {/* Radio dot */}
                            <div
                              className={`
                              mt-0.5 shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150
                              ${isSelected ? "border-green-500 bg-green-500" : "border-neutral-300 group-hover:border-neutral-400"}
                            `}
                            >
                              {isSelected && (
                                <Check
                                  className="w-2.5 h-2.5 text-white"
                                  strokeWidth={3}
                                />
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p
                                  className={`text-sm font-semibold leading-snug ${isSelected ? "text-neutral-900" : "text-neutral-800"}`}
                                >
                                  {address.landmark || "Delivery Address"}
                                </p>
                                {address.is_default && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide text-green-700 bg-[#BBFF99]/40 border border-green-200/50">
                                    <Star className="w-2 h-2 fill-green-600 text-green-600" />
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                                {address.address}
                              </p>

                              {/* Inline actions — stop propagation so they don't trigger selection */}
                              <div
                                className="flex items-center gap-0.5 mt-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {!address.is_default && (
                                  <>
                                    <button
                                      onClick={() =>
                                        handleSetDefault(address.id)
                                      }
                                      className="text-[11px] font-medium text-neutral-400 hover:text-green-600 transition-colors px-1.5 py-0.5 rounded-md hover:bg-green-50"
                                    >
                                      Set default
                                    </button>
                                    <span className="text-neutral-200 select-none">
                                      ·
                                    </span>
                                  </>
                                )}
                                <button
                                  onClick={() => handleDelete(address.id)}
                                  disabled={isThisDeleting}
                                  className="inline-flex bg-white items-center gap-1 text-[11px] font-medium text-neutral-500 hover:text-red-500 transition-colors px-2 py-1 rounded-md hover:bg-red-50 disabled:opacity-50"
                                >
                                  {isThisDeleting ? (
                                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-2.5 h-2.5" />
                                  )}
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>

                {/* Add new address row */}
                <button
                  onClick={() => setShowAddAddressDialog(true)}
                  className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-dashed border-neutral-200 text-xs font-medium text-neutral-400 hover:border-neutral-300 cursor-pointer hover:text-neutral-600 hover:bg-neutral-50/40 transition-all duration-150"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add new address
                </button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AddDeliveryAddressDialog
        open={showAddAddressDialog}
        onOpenChange={setShowAddAddressDialog}
      />
    </>
  );
}
