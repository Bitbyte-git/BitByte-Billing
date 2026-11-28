import axios from 'axios';


// VPN Proxy Adding
const hostname = window.location.hostname;

const defaultBaseUrl =
  hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : hostname === '100.117.72.102'
      ? 'http://100.117.72.102:3000/api'
      : 'https://bitbyte-server.onrender.com/api';


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultBaseUrl
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bbt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bbt_user');
      localStorage.removeItem('bbt_token');
      window.dispatchEvent(new Event('bbt-session-expired'));
    }
    return Promise.reject(error);
  }
);

export default api;

export const downloadPaymentAttachment = async (paymentId, fileName = 'payment-attachment') => {
  try {
    const response = await api.get(`/payments/${paymentId}/attachment`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  } catch (error) {
    console.error('Error downloading attachment', error);
    alert('Unable to download attachment. Please try again.');
  }
};

export const downloadPdf = async (invoiceId, invoiceNumber = 'Invoice') => {
  try {
    const response = await api.get(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoiceNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  } catch (error) {
    console.error('Error downloading PDF', error);
    alert('Unable to download PDF. Please try again.');
  }
};

export const downloadInternInvoicePdf = async (invoiceId, invoiceNumber = 'Intern-Invoice') => {
  try {
    const response = await api.get(`/intern-invoices/${invoiceId}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoiceNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  } catch (error) {
    console.error('Error downloading intern invoice PDF', error);
    alert('Unable to download intern invoice PDF. Please try again.');
  }
};

export const downloadQuotationPdf = async (quotationId, quotationNumber = 'Quotation', format = null) => {
  try {
    const params = format ? { format } : {};
    const response = await api.get(`/quotations/${quotationId}/pdf`, { responseType: 'blob', params });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    const suffix = format ? `-${format}` : '';
    link.setAttribute('download', `${quotationNumber}${suffix}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    return true;
  } catch (error) {
    console.error('Error downloading quotation PDF', error);
    alert('Unable to download quotation PDF. Please try again.');
    return false;
  }
};

export const downloadInvoiceForQuotation = async (quotationId, fallbackNumber = 'Invoice') => {
  try {
    const { data } = await api.get(`/invoices?quotationId=${quotationId}`);
    if (data && data.length > 0) {
      await downloadPdf(data[0]._id || quotationId, data[0].invoiceId || fallbackNumber);
      return true;
    } else {
      alert('Invoice has not been generated for this quotation yet.');
      return false;
    }
  } catch (error) {
    console.error('Error downloading invoice for quotation', error);
    alert('Unable to download invoice. Please try again.');
    return false;
  }
};
