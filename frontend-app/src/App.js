import UploadCSV from './components/UploadCSV';
import Dashboard from './components/Dashboard';

function App(){
  return (
    <div>
      <h1>Customer Segmentation Engine</h1>
      <UploadCSV onUploaded={(d)=>console.log('uploaded', d)} />
      <Dashboard />
    </div>
  );
}
export default App;
