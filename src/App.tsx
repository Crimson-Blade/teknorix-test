import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@components/Layout/Layout';
import Home from '@pages/Home';
import Job from '@pages/Job';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs/:slug" element={<Job />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
