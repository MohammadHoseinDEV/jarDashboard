import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import logo from '../../../../../assets/images/logo.png';
import close from '../../../../../assets/images/close.png';
import { normalizeTime, toShamsi } from '../../../../../Time/date';
import { useGetMenu } from '../../../../../hooks/menu/menuApi';
import { findMenu } from '../../../../../utils/rbac';
import { useGetPermissionSignature } from '../../../../../hooks/user/userApi';
import { useGetSignatureId } from '../../../../../hooks/Signature/Signature';
import { useGetProfile } from '../../../../../hooks/profile/profile';
import {
  useCreateSignDesignSupervisor,
  useCreateSignManager,
  useCreateSignReceiver,
  useCreateSignRequester,
} from '../../../Api/designWorkRequest';

const MENU_SLUG = 'design-work-request-form';
const ROLE_IDS = {
  manager: [
    '8132dd4b-2e30-458d-a9f4-7e3bb4c344db',
    'be56c065-9855-44d0-9f4d-929ef1d83b4f',
  ],
  designSupervisor: [
    'fa1367da-ab36-44ef-b018-8e9911f1279e',
    '7a0bcb84-1e92-4184-91ee-cda1b47a890a',
  ],
  requester: [],
  receiver: [],
};

const hasRole = (profile, roleIds) =>
  roleIds.length === 0 ||
  profile?.data?.companyRoles?.some((p) => roleIds.includes(p.roleId));

const signBtnClass =
  'mr-3 cursor-pointer rounded-[10px] bg-linear-to-br from-cyan-400 to-black/10 p-1 text-[12px] transition-all delay-75 duration-100 ease-in-out hover:scale-110 print:hidden';

function SignSlot({ image, canSign, onClick, imgClassName }) {
  if (image) {
    return (
      <img
        src={`data:image/png;base64,${image}`}
        alt="signature"
        className={imgClassName}
      />
    );
  }
  if (canSign) {
    return (
      <button onClick={onClick} className={signBtnClass}>
        ثبت امضاء
      </button>
    );
  }
  return (
    <span className="rounded-[10px] bg-red-500 p-1 text-[10px] print:hidden">
      عدم دسترسی
    </span>
  );
}

function FormDesignWorkRequestJsx({
  selectedWorkRequest,
  onSigned,
  setOpenForm,
}) {
  const { userInfo } = useSelector((state) => state.auth);

  const [openCode, setOpenCode] = useState(false);
  const [password, setPassword] = useState('');
  const [signatureType, setSignatureType] = useState(null);

  const [imgRequester, setImgRequester] = useState(null);
  const [imgManager, setImgManager] = useState(null);
  const [imgSupervisor, setImgSupervisor] = useState(null);
  const [imgReceiver, setImgReceiver] = useState(null);

  const handleOpenSignatureModal = (type) => {
    setSignatureType(type);
    setPassword('');
    setOpenCode(true);
  };

  // ---------------------------------------------------------------------
  // دسترسی امضاء
  const { data: menu } = useGetMenu();
  const workRequestMenu = findMenu(menu?.menus ?? [], MENU_SLUG);
  const menuId = workRequestMenu?.id;

  const { data: permission } = useGetPermissionSignature(userInfo?.userId);
  const canSign = permission?.data?.some(
    (p) => p.menuId === menuId && p.canSignature === true
  );

  const { data: profile } = useGetProfile();
  const canSignRequester = canSign && hasRole(profile, ROLE_IDS.requester);
  const canSignManager = canSign && hasRole(profile, ROLE_IDS.manager);
  const canSignSupervisor =
    canSign && hasRole(profile, ROLE_IDS.designSupervisor);
  const canSignReceiver = canSign && hasRole(profile, ROLE_IDS.receiver);

  // ---------------------------------------------------------------------
  // گرفتن عکس امضاء با ID کاربر امضاکننده
  // ⚠️ نام فیلدها را با پاسخ بک‌اند تطبیق بده
  const { data: signRequesterData } = useGetSignatureId(
    selectedWorkRequest?.requesterSignedByUserId
  );
  const { data: signManagerData } = useGetSignatureId(
    selectedWorkRequest?.managerSignedByUserId
  );
  const { data: signSupervisorData } = useGetSignatureId(
    selectedWorkRequest?.designSupervisorSignedByUserId
  );
  const { data: signReceiverData } = useGetSignatureId(
    selectedWorkRequest?.receiverSignedByUserId
  );

  useEffect(() => {
    setImgRequester(
      selectedWorkRequest?.isRequesterSigned === true &&
        signRequesterData?.data?.signatureImageBase64
        ? signRequesterData.data.signatureImageBase64
        : null
    );
    setImgManager(
      selectedWorkRequest?.isManagerSigned === true &&
        signManagerData?.data?.signatureImageBase64
        ? signManagerData.data.signatureImageBase64
        : null
    );
    setImgSupervisor(
      selectedWorkRequest?.isDesignSupervisorSigned === true &&
        signSupervisorData?.data?.signatureImageBase64
        ? signSupervisorData.data.signatureImageBase64
        : null
    );
    setImgReceiver(
      selectedWorkRequest?.isReceiverSigned === true &&
        signReceiverData?.data?.signatureImageBase64
        ? signReceiverData.data.signatureImageBase64
        : null
    );
  }, [
    signRequesterData,
    signManagerData,
    signSupervisorData,
    signReceiverData,
    selectedWorkRequest?.isRequesterSigned,
    selectedWorkRequest?.isManagerSigned,
    selectedWorkRequest?.isDesignSupervisorSigned,
    selectedWorkRequest?.isReceiverSigned,
  ]);

  // ---------------------------------------------------------------------
  const signRequester = useCreateSignRequester();
  const signManager = useCreateSignManager();
  const signSupervisor = useCreateSignDesignSupervisor();
  const signReceiver = useCreateSignReceiver();

  const signMutations = {
    requester: signRequester,
    manager: signManager,
    designSupervisor: signSupervisor,
    receiver: signReceiver,
  };

  const handleSubmitSign = (e) => {
    e.preventDefault();
    const mutation = signMutations[signatureType];
    if (!mutation) return;

    mutation.mutate(
      { id: selectedWorkRequest?.id, signaturePassword: password },
      {
        onSuccess: () => {
          setOpenCode(false);
          setPassword('');
          setOpenForm(false);
        },
      }
    );
  };

  const isSubmitting = Object.values(signMutations).some((m) => m.isPending);

  // ---------------------------------------------------------------------
  return (
    <>
      <div
        className="relative border bg-white text-black"
        style={{ width: '148mm', minHeight: '210mm' }}
      >
        {/* Header */}
        <div className="grid grid-cols-4">
          <div className="flex items-center justify-center border-b border-l">
            <img src={logo} alt="logo" width={60} />
          </div>
          <div className="col-span-2 flex items-center justify-center border-b border-l">
            <h1 className="font-[SamimBold] text-[15px]">
              فرم درخواست کار واحد طراحی
            </h1>
          </div>
          <div className="flex flex-col justify-center border-b pr-2 text-[11px]">
            <p className="space-x-1">
              <span className="font-[SamimBold]">کد سند :</span>
              <span className="font-[AvenirLTProHeavy]">F1002</span>
            </p>
            <p className="space-x-1">
              <span className="font-[SamimBold]">شماره ویرایش :</span>
              <span className="font-[AvenirLTProHeavy]">00</span>
            </p>
            <p className="space-x-1">
              <span className="font-[SamimBold]">تاریخ ویرایش :</span>
              <span className="font-[AvenirLTProHeavy]">1401/05/01</span>
            </p>
          </div>
        </div>

        {/* Date & Number */}
        <div className="flex items-center justify-around text-[12px]">
          <p className="flex items-center space-x-1">
            <span className="font-bold">تاریخ :</span>
            <span className="font-[AvenirLTProMedium] text-black">
              {toShamsi(selectedWorkRequest?.requestDate)}
            </span>
          </p>
          <p className="flex items-center space-x-1">
            <span className="font-bold">شماره :</span>
            <span className="font-[AvenirLTProMedium] text-black">
              {selectedWorkRequest?.formNumber}
            </span>
          </p>
        </div>

        {/* Request */}
        <div className="grid h-60 grid-cols-[5%_95%]">
          <div className="flex items-center justify-center border-t border-b border-l">
            <p className="-rotate-90 text-[12px] font-bold">درخواست</p>
          </div>
          <div className="border-t border-b p-1 text-[13px]">
            <p className="flex items-center space-x-1">
              <span>واحد درخواست کننده :</span>
              <span className="text-black">
                {selectedWorkRequest?.requestingUnit}
              </span>
            </p>
            <p className="flex items-center space-x-1">
              <span>ساعت درخواست :</span>
              <span className="font-[AvenirLTProMedium] text-black">
                {normalizeTime(selectedWorkRequest?.requestTime)}
              </span>
            </p>
            <div className="grid grid-cols-5">
              <div className="col-span-2">
                <p>شرح درخواست :</p>
              </div>
              <p className="flex items-center space-x-1">
                <span>پیوست</span>
                <span className="text-black">
                  {selectedWorkRequest?.hasAttachment === true
                    ? 'دارد'
                    : 'ندارد'}
                </span>
              </p>
              <p className="col-span-2">
                <span>پیوست :</span>
              </p>
            </div>
            <div className="grid h-30 grid-cols-2 space-y-1 text-justify text-[10px]">
              <p className="px-1 text-black">
                {!selectedWorkRequest?.requestDescription ||
                selectedWorkRequest?.requestDescription === 'string'
                  ? 'بدون شرح درخواست'
                  : selectedWorkRequest?.requestDescription}
              </p>
              <p className="px-1 text-black"></p>
            </div>
            <div className="grid grid-cols-2">
              <div className="flex items-center">
                <span>نام و امضاء درخواست کننده :</span>
                <SignSlot
                  image={imgRequester}
                  canSign={canSignRequester}
                  onClick={() => handleOpenSignatureModal('requester')}
                  imgClassName="mr-2 h-14 w-24 object-contain"
                />
              </div>
              <div className="flex items-center">
                <span>تایید مدیریت :</span>
                <SignSlot
                  image={imgManager}
                  canSign={canSignManager}
                  onClick={() => handleOpenSignatureModal('manager')}
                  imgClassName="mr-2 h-14 w-24 object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Designer */}
        <div className="grid h-60 grid-cols-[5%_95%]">
          <div className="flex items-center justify-center border-b border-l">
            <span className="-rotate-90 text-[12px] font-bold whitespace-nowrap">
              نظریه واحد طراحی
            </span>
          </div>
          <div className="border-b p-1 text-[12px]">
            <div>
              <p>درصورت موافقت اولویت انجام کار :</p>
              <p></p>
            </div>
            <div>
              <p>توضیحات :</p>
              <p className="h-30 text-justify text-black"></p>
            </div>
            <div className="flex items-center justify-center pt-1 pr-30">
              <p>امضاء سرپرست طراحی :</p>
              <SignSlot
                image={imgSupervisor}
                canSign={canSignSupervisor}
                onClick={() => handleOpenSignatureModal('designSupervisor')}
                imgClassName="mr-2 h-14 w-24 object-contain"
              />
            </div>
          </div>
        </div>

        {/* Designer S3 */}
        <div className="grid h-50 grid-cols-[5%_95%]">
          <div className="flex items-center justify-center border-b border-l">
            <span className="-rotate-90 text-[12px] font-bold whitespace-nowrap">
              رسید واحد طراحی
            </span>
          </div>
          <div className="space-y-1 p-1 text-[12px]">
            <div>
              <p>تاریخ تحویل کار به واحد درخواست کننده :</p>
              <p></p>
            </div>
            <div>
              <p>ساعت تحویل کار :</p>
              <p className="text-justify text-black"></p>
            </div>
            <div>
              <p>پیش بینی زمان تحویل کار :</p>
              <p></p>
            </div>
            <div className="h-25 text-justify">
              <p>توضیحات :</p>
              <p></p>
            </div>
            <div className="flex items-center justify-center pr-30">
              <p>امضاء تحویل گیرنده :</p>
              <SignSlot
                image={imgReceiver}
                canSign={canSignReceiver}
                onClick={() => handleOpenSignatureModal('receiver')}
                imgClassName="mr-2 h-14 w-24  object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Signature code modal */}
      <div
        className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-300 print:hidden ${
          openCode ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          onClick={() => setOpenCode(false)}
        />
        <form
          onSubmit={handleSubmitSign}
          className={`relative transform rounded-[15px] bg-linear-to-br from-black to-gray-600 p-6 text-white shadow-2xl transition-all duration-300 ${
            openCode
              ? 'translate-y-0 scale-100 opacity-100'
              : '-translate-y-10 scale-0 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between pb-5">
            <h1>کد امضاء</h1>
            <span
              onClick={() => setOpenCode(false)}
              className="cursor-pointer rounded-[10px] bg-white/80 p-1.5 transition-all delay-100 duration-75 ease-in-out hover:bg-black"
            >
              <img src={close} alt="close" width={20} />
            </span>
          </div>
          <input
            type="text"
            placeholder="ثبت کدامضاء"
            autoComplete="off"
            value={password}
            name="signaturePassword"
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            className="m-2 w-full rounded-xl bg-white/10 p-3 font-[Samim] text-[18px] text-white outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting || !password}
            onClick={handleSubmitSign}
            className="float-left mt-2 cursor-pointer rounded-[10px] bg-green-500 p-2 transition-all delay-75 duration-100 hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'در حال ثبت...' : 'تایید'}
          </button>
        </form>
      </div>
    </>
  );
}

export default FormDesignWorkRequestJsx;
