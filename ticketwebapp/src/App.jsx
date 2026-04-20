import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import SellerDashboard from './pages/SellerDashboard';
import DeliveryDashboard from './pages/DeliveryDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribeDoc = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      try {
        if (currentUser) {
          setUser(currentUser);
          const userRef = doc(db, 'users', currentUser.uid);
          unsubscribeDoc = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
              setRole(docSnap.data().role);
              setLoading(false);
            } else {
              setRole('unknown');
              // Mantener loading un momento mientras se crea el doc en registro
              setTimeout(() => setLoading(false), 2500);
            }
          }, (err) => {
            console.error("Error en Firestore:", err);
            setError("Error de permisos en la base de datos.");
            setLoading(false);
          });
        } else {
          setUser(null);
          setRole(null);
          setLoading(false);
        }
      } catch (err) {
        console.error("Auth error:", err);
        setError(err.message);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  if (error) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '50px', color: 'red' }}>
      <h1>Error de Aplicación</h1>
      <p>{error}</p>
      <button className="btn btn-secondary" onClick={() => window.location.reload()}>Reintentar</button>
    </div>
  );

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>
      <h2>Loading App...</h2>
    </div>
  );

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to={
          role === 'admin' ? '/admin' :
            role === 'organizer' ? '/admin' :
              role === 'seller' ? '/seller' :
                role === 'delivery' ? '/delivery' : '/no-role'
        } />} />

        <Route path="/admin" element={user && (role === 'admin' || role === 'organizer') ? <AdminDashboard /> : <Navigate to="/login" />} />
        <Route path="/seller" element={user && role === 'seller' ? <SellerDashboard /> : <Navigate to="/login" />} />
        <Route path="/delivery" element={user && role === 'delivery' ? <DeliveryDashboard /> : <Navigate to="/login" />} />

        <Route path="/no-role" element={
          <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Acceso Restringido</h1>
            <p>Tu cuenta no tiene un rol asignado en la base de datos.</p>
            <p style={{ marginTop: '10px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              UID: {user?.uid}
            </p>

            <div className="card" style={{ marginTop: '30px', border: '1px solid var(--accent)' }}>
              <h3>¿Atascado? Prueba esto:</h3>
              <p>Haz clic abajo para intentar crear tu rol de <strong>Administrador</strong> manualmente.</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: '15px' }}
                onClick={async () => {
                  try {
                    const { setDoc, doc } = await import('firebase/firestore');
                    await setDoc(doc(db, 'users', user.uid), {
                      uid: user.uid,
                      email: user.email,
                      name: 'Admin User',
                      role: 'admin',
                      createdAt: new Date()
                    });
                    alert('¡Cuenta reparada! La página se recargará.');
                    window.location.reload();
                  } catch (e) {
                    alert('Error: ' + e.message + '\n\nVerifica que tus Reglas de Firestore permitan escritura.');
                  }
                }}
              >
                Auto-Reparar como Administrador
              </button>
            </div>

            <button className="btn btn-secondary" style={{ marginTop: '30px' }} onClick={() => auth.signOut()}>Cerrar Sesión</button>
          </div>
        } />

        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
