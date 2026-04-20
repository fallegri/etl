import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { signOut } from 'firebase/auth';

const DeliveryDashboard = () => {
    const [scanResult, setScanResult] = useState(null);
    const [lastScannedId, setLastScannedId] = useState(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);

        async function onScanSuccess(decodedText) {
            console.log("QR Escaneado:", decodedText);
            try {
                const data = JSON.parse(decodedText);
                const ticketId = data.ticketId;

                if (ticketId && ticketId !== lastScannedId) {
                    setLastScannedId(ticketId);
                    await validateTicket(ticketId);
                    setTimeout(() => setLastScannedId(null), 5000);
                }
            } catch (err) {
                console.warn("QR no es JSON:", decodedText);
                // Si el QR tiene formato de ID de Firebase (20+ chars) intentamos validarlo directo
                if (decodedText.length > 15 && decodedText !== lastScannedId) {
                    setLastScannedId(decodedText);
                    await validateTicket(decodedText);
                    setTimeout(() => setLastScannedId(null), 5000);
                }
            }
        }

        function onScanFailure(error) {
            // handle scan failure, usually better to ignore and keep scanning.
        }

        return () => {
            scanner.clear().catch(error => console.error("Failed to clear scanner", error));
        };
    }, [lastScannedId]);

    const validateTicket = async (id) => {
        try {
            const ticketRef = doc(db, 'tickets', id);
            const ticketSnap = await getDoc(ticketRef);

            if (ticketSnap.exists()) {
                const ticket = ticketSnap.data();
                if (ticket.status === 'sold') {
                    await updateDoc(ticketRef, {
                        status: 'delivered',
                        deliveredAt: new Date(),
                        deliveredBy: auth.currentUser.uid
                    });
                    setScanResult({ valid: true, msg: `VALID: ${ticket.eventName}`, type: ticket.unitType });
                } else if (ticket.status === 'delivered') {
                    setScanResult({ valid: false, msg: 'ALREADY USED / USADO' });
                } else {
                    setScanResult({ valid: false, msg: `INVALID STATUS: ${ticket.status}` });
                }
            } else {
                setScanResult({ valid: false, msg: 'TICKET NOT FOUND' });
            }
        } catch (error) {
            console.error(error);
            setScanResult({ valid: false, msg: 'ERROR: ' + error.message });
        }
    };

    return (
        <div className="container">
            <nav className="navbar">
                <h1>Scanner</h1>
                <button className="btn btn-secondary" onClick={() => signOut(auth)}>Logout</button>
            </nav>

            <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <div id="reader" style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}></div>

                {scanResult && (
                    <div className="card" style={{
                        marginTop: '20px',
                        textAlign: 'center',
                        border: `2px solid ${scanResult.valid ? '#4ade80' : '#f87171'}`,
                        background: scanResult.valid ? 'rgba(74, 222, 128, 0.1)' : 'rgba(248, 113, 113, 0.1)'
                    }}>
                        <h2 style={{ color: scanResult.valid ? '#4ade80' : '#f87171', marginBottom: '10px' }}>
                            {scanResult.valid ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                        </h2>
                        <h3>{scanResult.msg}</h3>
                        {scanResult.type && <p style={{ marginTop: '10px' }}>Type: <strong>{scanResult.type}</strong></p>}

                        <button className="btn btn-secondary" onClick={() => setScanResult(null)} style={{ marginTop: '20px' }}>
                            Scan Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliveryDashboard;
