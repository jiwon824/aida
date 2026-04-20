import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import MnistDevTest from './mnist/MnistDevTest'
import PetDevTest from './pet/PetDevTest'

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: '16px', display: 'flex', gap: '16px' }}>
        <Link to="/mnist-test">MNIST 테스트</Link>
        <Link to="/pet-test">PET 테스트</Link>
      </nav>

      <Routes>
        <Route path="/mnist-test" element={<MnistDevTest />} />
        <Route path="/pet-test" element={<PetDevTest />} />
      </Routes>
    </BrowserRouter>
  )
}
