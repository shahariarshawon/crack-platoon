'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { HouseQRCard } from '@/components/qr/HouseQRCard';

export default function HouseOwnerQRPage() {
  const [qrData, setQrData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHouseQR = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

      // For house owner, get house ID first or pass me/qr
      const res = await fetch(`${baseUrl}/house-owner/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const houseId = json.data?.house?.id;
        if (houseId) {
          const qrRes = await fetch(`${baseUrl}/houses/${houseId}/qr`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (qrRes.ok) {
            const qrJson = await qrRes.json();
            setQrData(qrJson.data);
          }
        }
      }
    } catch {
      // Ignored
    } finally {
      setIsLoading(false);
    }
  };

  const handleRotate = async () => {
    if (!qrData?.houseId) return;
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

    const res = await fetch(`${baseUrl}/houses/${qrData.houseId}/qr/rotate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = await res.json();
      setQrData(json.data);
    }
  };

  useEffect(() => {
    fetchHouseQR();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My House QR Code"
        description="Print or display your signed House QR code at your entrance door for manual pedal van collection verification."
        breadcrumb="House Owner / Door Tag QR"
      />

      <HouseQRCard
        houseId={qrData?.houseId || 'my-house'}
        qrData={qrData}
        onRotate={handleRotate}
        isLoading={isLoading}
      />
    </div>
  );
}
