"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogCancel,

} from "@/components/ui/alert-dialog"

interface UpgradeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const UpgradeModal = ({
    open,
    onOpenChange
}: UpgradeModalProps) => {
    const [code, setCode] = useState("")
    const [codeError, setCodeError] = useState("")

    const startCheckout = () => {
        const promoCode = code.trim().toUpperCase()
        if (promoCode && promoCode !== "TRIGGR100") {
            setCodeError("Invalid promo code")
            return
        }
        window.location.href = promoCode
            ? `/api/polar/checkout?code=${encodeURIComponent(promoCode)}`
            : "/api/polar/checkout"
    }

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Upgrade To Pro</AlertDialogTitle>
                <AlertDialogDescription>
                    Subscribe for $10/month to create workflows. A trial promo code gives one month without a card. Add a payment method after the trial to continue.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
                aria-label="Promo code"
                placeholder="Promo code (optional)"
                value={code}
                onChange={(event) => { setCode(event.target.value); setCodeError("") }}
            />
            {codeError && <p role="alert" className="text-sm text-destructive">{codeError}</p>}
            <AlertDialogFooter>
                <AlertDialogCancel>
                    Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={(event) => { event.preventDefault(); startCheckout() }}>
                    Continue to checkout
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    )
}
