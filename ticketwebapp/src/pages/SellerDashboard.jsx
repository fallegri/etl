import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot } from 'firebase/firestore';
import { QRCodeCanvas } from 'qrcode.react';
import { db, auth } from '../firebase';
import { signOut } from 'firebase/auth';

const SellerDashboard = () => {
    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [ticketId, setTicketId] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const q = query(collection(db, 'events'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsubscribe();
    }, []);

    const handleSell = async () => {
        if (!selectedEvent) return;
        setLoading(true);
        try {
            const docRef = await addDoc(collection(db, 'tickets'), {
                eventId: selectedEvent.id,
                eventName: selectedEvent.name,
                price: selectedEvent.price,
                unitType: selectedEvent.unitType,
                status: 'sold',
                soldBy: auth.currentUser.uid,
                soldAt: new Date()
            });
            setTicketId(docRef.id);
        } catch (error) {
            console.error(error);
            alert('Sale failed');
        } finally {
            setLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedEvent(null);
        setTicketId(null);
    };

    return (
        <div className="container">
            <nav className="navbar">
                <h1>Seller Dashboard</h1>
                <button className="btn btn-secondary" onClick={() => signOut(auth)}>Logout</button>
            </nav>

            <div className="grid">
                {events.map(event => (
                    <div key={event.id} className="card">
                        <h3>{event.name}</h3>
                        <p>{event.description}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>${event.price}</span>
                            <button className="btn btn-primary" onClick={() => setSelectedEvent(event)}>Sell Ticket</button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedEvent && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '400px', textAlign: 'center' }}>
                        <h2>{selectedEvent.name}</h2>
                        <p style={{ marginBottom: '20px' }}>Price: ${selectedEvent.price}</p>

                        {!ticketId ? (
                            <button className="btn btn-primary" onClick={handleSell} disabled={loading} style={{ width: '100%' }}>
                                {loading ? 'Generating...' : 'Confirm Sale & Generate QR'}
                            </button>
                        ) : (
                            <div style={{ background: 'white', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
                                <QRCodeCanvas value={JSON.stringify({ ticketId })} size={200} />
                                <p style={{ color: 'black', marginTop: '10px', fontSize: '0.8rem' }}>ID: {ticketId}</p>
                            </div>
                        )}

                        <button className="btn btn-secondary" onClick={closeModal} style={{ marginTop: '20px', width: '100%' }}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellerDashboard;
