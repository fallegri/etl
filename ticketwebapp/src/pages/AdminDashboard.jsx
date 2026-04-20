import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { signOut } from 'firebase/auth';

const AdminDashboard = () => {
    const [events, setEvents] = useState([]);
    const [showModal, setShowModal] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [unitType, setUnitType] = useState('General');

    useEffect(() => {
        const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setEvents(list);
        });
        return () => unsubscribe();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, 'events'), {
                name,
                description,
                price: Number(price),
                unitType,
                createdAt: new Date(),
                createdBy: auth.currentUser.uid
            });
            setShowModal(false);
            setName(''); setDescription(''); setPrice('');
            alert('Event Created!');
        } catch (error) {
            console.error(error);
            alert('Error creating event');
        }
    };

    return (
        <div className="container">
            <nav className="navbar">
                <h1>Admin Dashboard</h1>
                <div className="nav-links">
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Event</button>
                    <button className="btn btn-secondary" onClick={() => signOut(auth)}>Logout</button>
                </div>
            </nav>

            <div className="grid">
                {events.map(event => (
                    <div key={event.id} className="card">
                        <h3>{event.name}</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>{event.unitType}</p>
                        <p style={{ marginBottom: '15px' }}>{event.description}</p>
                        <h2 style={{ color: 'var(--primary)' }}>${event.price}</h2>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    backdropFilter: 'blur(5px)'
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '500px' }}>
                        <h2>Create New Event</h2>
                        <form onSubmit={handleCreate}>
                            <input placeholder="Event Name" value={name} onChange={e => setName(e.target.value)} required />
                            <textarea
                                placeholder="Description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                style={{ width: '100%', padding: '10px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--glass-border)', color: 'white', borderRadius: '8px', marginBottom: '15px' }}
                            />
                            <input type="number" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} required />
                            <input placeholder="Unit Type (e.g. VIP, General)" value={unitType} onChange={e => setUnitType(e.target.value)} required />

                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
