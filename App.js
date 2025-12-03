import { StatusBar } from 'expo-status-bar';
import React from 'react';
import HomePage from './HomePage';

export default function App() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#000" />
      <HomePage />
    </>
  );
}