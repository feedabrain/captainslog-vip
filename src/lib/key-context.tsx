"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { deriveKey, generateSalt } from "@/lib/crypto";

interface KeyContextValue {
  cryptoKey: CryptoKey | null;
  salt: string | null;
  isKeySet: boolean;
  setKeyFromPassphrase: (passphrase: string, salt: string) => Promise<void>;
  initWithNewPassphrase: (passphrase: string) => Promise<string>;
  clearKey: () => void;
}

const KeyContext = createContext<KeyContextValue | null>(null);

export function KeyProvider({ children }: { children: React.ReactNode }) {
  const [cryptoKey, setCryptoKey] = useState<CryptoKey | null>(null);
  const [salt, setSalt] = useState<string | null>(null);

  const setKeyFromPassphrase = useCallback(
    async (passphrase: string, existingSalt: string) => {
      const key = await deriveKey(passphrase, existingSalt);
      setCryptoKey(key);
      setSalt(existingSalt);
    },
    []
  );

  const initWithNewPassphrase = useCallback(async (passphrase: string) => {
    const newSalt = generateSalt();
    const key = await deriveKey(passphrase, newSalt);
    setCryptoKey(key);
    setSalt(newSalt);
    return newSalt;
  }, []);

  const clearKey = useCallback(() => {
    setCryptoKey(null);
    setSalt(null);
  }, []);

  return (
    <KeyContext.Provider
      value={{
        cryptoKey,
        salt,
        isKeySet: cryptoKey !== null,
        setKeyFromPassphrase,
        initWithNewPassphrase,
        clearKey,
      }}
    >
      {children}
    </KeyContext.Provider>
  );
}

export function useKey() {
  const ctx = useContext(KeyContext);
  if (!ctx) throw new Error("useKey must be used within KeyProvider");
  return ctx;
}
