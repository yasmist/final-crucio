import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Laboratory from './pages/Laboratory'
import Experiments from './pages/Experiments'
import Assistant from './pages/Assistant'
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/laboratory" element={<Laboratory />} />
        <Route path="/experiments" element={<Experiments />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  )
}
