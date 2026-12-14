import { useSelector } from 'react-redux';
import API_HOST from '../../../../API/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';

const BASE_API = `${API_HOST}:5271/api/DesignWorkRequestForm`;

export const useGetDesignWorkRequest = ({ search, page, pageSize }) => {
  const { token } = useSelector((state) => state.auth);

  const getReport = useQuery({
    queryKey: ['work', token, search, page, pageSize],
    queryFn: async () => {
      const res = await axios.get(`${BASE_API}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { search, page, pageSize },
      });
      return res.data;
    },
  });
  return getReport;
};

export const useGetAllDesignWorkRequest = () => {
  const { token } = useSelector((state) => state.auth);

  const getReport = useQuery({
    queryKey: ['work', token],
    queryFn: async () => {
      const res = await axios.get(`${BASE_API}/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
  });
  return getReport;
};

export const useCreateDesignWorkRequest = () => {
  const { token } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const createReport = useMutation({
    mutationFn: async (form) => {
      const res = await axios.post(`${BASE_API}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('درخواست کار با موفقیت ایجاد شد');
      queryClient.invalidateQueries({ queryKey: ['work', token] });
    },
    onError: (e) => {
      toast.error(e.response.data.message || 'خطا در ثبت درخواست کار');
    },
  });
  return createReport;
};

export const useDeleteDesignWorkRequest = () => {
  const { token } = useSelector((state) => state.auth);
  const queryclient = useQueryClient();

  const deleteReport = useMutation({
    mutationFn: async (id) => {
      const res = await axios.delete(`${BASE_API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('درخواست کار با موفقیت حذف شد');
      queryclient.invalidateQueries({ queryKey: ['work', token] });
    },
    onError: (e) => {
      toast.error(e.respons.data.message || 'خطا در حذف گزارش کار');
    },
  });
  return deleteReport;
};

export const useCreateSignRequester = () => {
  const { token } = useSelector((state) => state.auth);
  const queryclient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, signaturePassword }) => {
      return await axios.post(
        `${BASE_API}/${id}/sign/requester`,
        { signaturePassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      toast.success('امضاء با موفقیت ثبت شد');
      queryclient.invalidateQueries({ queryKey: ['work'] });
    },
    onError: (e) => {
      toast.error(e?.response?.data?.message || 'خطا در ثبت امضاء  ');
    },
  });
};

export const useCreateSignManager = () => {
  const { token } = useSelector((state) => state.auth);
  const queryclient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, signaturePassword }) => {
      return await axios.post(
        `${BASE_API}/${id}/sign/manager`,
        { signaturePassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      toast.success('امضاء با موفقیت ثبت شد');
      queryclient.invalidateQueries({ queryKey: ['work'] });
    },
    onError: (e) => {
      toast.error(e?.response?.data?.message || 'خطا در ثبت امضاء  ');
    },
  });
};

export const useCreateSignDesignSupervisor = () => {
  const { token } = useSelector((state) => state.auth);
  const queryclient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, signaturePassword }) => {
      return await axios.post(
        `${BASE_API}/${id}/sign/design-supervisor`,
        { signaturePassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      toast.success('امضاء با موفقیت ثبت شد');
      queryclient.invalidateQueries({ queryKey: ['work'] });
    },
    onError: (e) => {
      console.log('SIGN ERROR:', {
        status: e?.response?.status,
        data: e?.response?.data,
        message: e?.message,
      });

      toast.error(e?.response?.data?.message || 'خطا در ثبت امضاء');
    },
  });
};

export const useCreateSignReceiver = () => {
  const { token } = useSelector((state) => state.auth);
  const queryclient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, signaturePassword }) => {
      return await axios.post(
        `${BASE_API}/${id}/sign/receiver`,
        { signaturePassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      toast.success('امضاء با موفقیت ثبت شد');
      queryclient.invalidateQueries({ queryKey: ['work'] });
    },
    onError: (e) => {
      toast.error(e?.response?.data?.message || 'خطا در ثبت امضاء  ');
    },
  });
};
