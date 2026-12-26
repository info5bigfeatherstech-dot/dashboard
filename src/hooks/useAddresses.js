"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  checkPincodeServiceability,
  createAddress,
  deleteAddressById,
  getAddresses,
  lookupPincode,
  updateAddressById,
} from "@/services/address.service";

export const ADDRESS_KEYS = {
  all: ["customer", "addresses"],
  pincode: (pin) => ["pincode", pin],
};

export function useAddresses() {
  return useQuery({
    queryKey: ADDRESS_KEYS.all,
    queryFn: getAddresses,
  });
}

export function useAddAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESS_KEYS.all });
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAddressById,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESS_KEYS.all });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAddressById,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESS_KEYS.all });
    },
  });
}

export function usePincodeLookup() {
  return useMutation({
    mutationFn: lookupPincode,
  });
}

export function usePincodeServiceability() {
  return useMutation({
    mutationFn: checkPincodeServiceability,
  });
}
