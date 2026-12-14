import React from 'react';
import { FiCalendar } from 'react-icons/fi';
import { normalizeTime, toShamsi } from '../../../../../Time/date';
import ReportAction from '../module/ReportAction';

function Table({
  filteredData,
  canEdit,
  canDelete,
  openEdit,
  askDelete,
  setOpenFormReport,
  setSelectedReport,
}) {
  return (
    <div>
      <table className="w-full border-separate border-spacing-y-0 max-md:hidden">
        <thead className="bg-[#0b0c12] text-white/70">
          <tr className="5xl:text-[25px] max-2xl:text-[12px]">
            <th className="5xl:py-5 rounded-tr-[10px] border-t border-r border-b border-white/30 py-3 pr-5 max-2xl:py-2">
              ردیف
            </th>
            <th className="border-t border-b border-white/30">ساعت درخواست</th>
            <th className="border-t border-b border-white/30">
              واحد درخواست کننده
            </th>

            <th className="border-t border-b border-white/30">شماره فرم</th>
            <th className="border-t border-b border-white/30">
              تاریخ ثبت درخواست
            </th>

            <th className="border-t border-b border-white/30">
              تاریخ امضاء مدیریت
            </th>
            <th className="5xl:w-70 w-55 border-t border-b border-white/30 max-2xl:w-50">
              وضعیت
            </th>
            <th className="rounded-tl-[10px] border-t border-b border-l border-white/30">
              عملیات
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredData?.map((e, index) => (
            <tr key={e.id} className="text-center">
              <td className="size-5 border-b border-white/20">
                <p className="5xl:text-[20px] my-3 mr-5 rounded-[10px] border border-white/10 bg-[#131720] py-1 font-[AvenirLTProMedium] text-white/70 max-2xl:text-[12px]">
                  {index + 1}
                </p>
              </td>
              <td className="5xl:text-[28px] border-b border-white/20 max-2xl:text-[12px]">
                <p className="mx-1 rounded-[10px] border border-[#32a3de]/40 bg-[#182228] font-[AvenirLTProBook] text-[#32a3de]">
                  {normalizeTime(e.requestTime)}
                </p>
              </td>
              <td className="5xl:text-[28px] border-b border-white/20 font-[Vazirmatn] text-white max-2xl:text-[12px]">
                {e?.requestingUnit ?? '--'}
              </td>

              <td className="5xl:text-[28px] border-b border-white/20 max-2xl:text-[12px]">
                <p className="mx-1 rounded-[10px] border border-[#32a3de]/40 bg-[#182228] font-[AvenirLTProBook] text-[#32a3de]">
                  {e?.formNumber}
                </p>
              </td>
              <td className="5xl:text-[28px] flex items-center justify-center border-b border-white/20 py-5 font-[AvenirLTProBook] text-white max-2xl:text-[12px]">
                <p className="5xl:text-[30px] pl-2 text-[20px] text-[#863515] max-2xl:text-[15px]">
                  <FiCalendar />
                </p>

                {toShamsi(e?.createdAt)}
              </td>

              <td className="5xl:text-[28px] border-b border-white/20 max-2xl:text-[12px]">
                <div className="flex items-center justify-center space-x-2">
                  <p className="5xl:text-[30px] text-[20px] text-[#863515] max-2xl:text-[15px]">
                    <FiCalendar />
                  </p>
                  <p className="font-[AvenirLTProBook] text-white">
                    {toShamsi(e?.managerSignedAt)}
                  </p>
                </div>
              </td>
              <td className="border-b border-white/20 max-2xl:text-[12px]">
                {(() => {
                  if (e?.isManagerSigned === true) {
                    return (
                      <p className="rounded-[10px] bg-[#1b4025]/50 py-1 text-[#3cbb30]">
                        تکمیل شده
                      </p>
                    );
                  }
                  if (e?.isRequesterSigned === false) {
                    return (
                      <p className="5xl:py-2 5xl:text-[20px] rounded-[10px] border bg-[#262627]/70 py-1 text-[#f9e2af]">
                        درانتظار امضاء درخواست کننده
                      </p>
                    );
                  }
                  if (e?.isManagerSigned === false) {
                    return (
                      <p className="5xl:py-2 5xl:text-[20px] rounded-[10px] bg-[#262627]/70 py-1 text-[#f9e2af]">
                        درانتظار امضاء مدیر کارخانه
                      </p>
                    );
                  }
                  if (e?.isDesignSupervisorSigned === false) {
                    return (
                      <p className="5xl:py-2 5xl:text-[20px] rounded-[10px] border bg-[#262627]/70 py-1 text-[#f9e2af]">
                        درانتظار امضاء مسئول طراحی
                      </p>
                    );
                  }
                  if (e?.isReceiverSigned === false) {
                    return (
                      <p className="5xl:py-2 5xl:text-[20px] rounded-[10px] border bg-[#262627]/70 py-1 text-[#f9e2af]">
                        درانتظار امضاء تحویل گیرنده
                      </p>
                    );
                  }
                })()}
              </td>
              <td className="border-b border-white/20">
                <ReportAction
                  report={e}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  openEdit={openEdit}
                  askDelete={askDelete}
                  setOpenFormReport={setOpenFormReport}
                  setSelectedReport={setSelectedReport}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
