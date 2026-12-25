import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { DEMO_USER, isDemoSession } from './lib/session';

import Layout from './components/common/Layout';
import LoadingScreen from './components/common/LoadingScreen';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import AssetDetail from './pages/AssetDetail';
import Maintenance from './pages/Maintenance';
import ChecklistRunner from './pages/ChecklistRunner';
import Trainings from './pages/Trainings';
import Reports from './pages/Reports';
import { AgentProvider } from './context/AgentContext';

interface SessionUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(isDemoSession());

  useEffect(() => {
    if (demo) {
      setUser(DEMO_USER);
      setRole(DEMO_USER.role);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          const newRole = 'tech';
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            role: newRole,
            createdAt: serverTimestamp(),
          });
          setRole(newRole);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [demo]);

  if (loading) return <LoadingScreen />;

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            !user ? (
              <Login
                onDemoStart={() => {
                  setDemo(true);
                  setUser(DEMO_USER);
                  setRole(DEMO_USER.role);
                }}
              />
            ) : (
              <Navigate to="/" />
            )
          }
        />

        <Route
          element={
            user ? (
              <AgentProvider>
                <Layout user={user} role={role} demo={demo} />
              </AgentProvider>
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/maintenance/run/:id" element={<ChecklistRunner />} />
          <Route path="/trainings" element={<Trainings />} />
          <Route path="/reports" element={<Reports />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
