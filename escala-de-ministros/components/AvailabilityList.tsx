
import React, { useState, useMemo } from 'react';
// FIX: Corrected date-fns imports to resolve module errors.
import { format, isSameMonth, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { UserRole, MinisterialFunction, Availability } from '../types';
import Modal from './Modal';

declare const jspdf: any;

interface AvailabilityListProps {
  currentDate: Date;
}

const AvailabilityList: React.FC<AvailabilityListProps> = ({ currentDate }) => {
  const { availabilities, deleteAvailability, assignFunction, validatedMonths } = useStore();
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAvailability, setSelectedAvailability] = useState<Availability | null>(null);
  const [selectedFunction, setSelectedFunction] = useState<MinisterialFunction | undefined>(undefined);

  const monthKey = format(currentDate, 'yyyy-MM');
  const isMonthValidated = validatedMonths[monthKey] || false;

  const filteredAvailabilities = useMemo(() => {
    return availabilities
      .filter(a => isSameMonth(parseISO(a.date), currentDate))
      .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());
  }, [availabilities, currentDate]);

  const handleAssignClick = (availability: Availability) => {
    setSelectedAvailability(availability);
    setSelectedFunction(availability.assignedFunction || MinisterialFunction.PALAVRA);
    setIsModalOpen(true);
  };
  
  const handleConfirmAssignment = () => {
    if (selectedAvailability && selectedFunction !== undefined) {
      assignFunction(selectedAvailability.id, selectedFunction);
    }
    setIsModalOpen(false);
    setSelectedAvailability(null);
  };

  const handleGeneratePDF = () => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();

    const capitalizeFirstLetter = (string: string) => {
      if (!string) return '';
      return string.charAt(0).toUpperCase() + string.slice(1);
    };

    const monthName = capitalizeFirstLetter(format(currentDate, 'MMMM yyyy', { locale: ptBR }));
    const title = `Relatório de Disponibilidade - ${monthName}`;

    doc.text(title, 14, 16);

    const tableColumn = ["Data", "Ministro", "Função Designada", "Observação"];
    const tableRows: string[][] = [];

    filteredAvailabilities.forEach(avail => {
      const availData = [
        format(parseISO(avail.date), 'dd/MM/yyyy'),
        avail.userName,
        avail.assignedFunction || 'Não definida',
        avail.observation || '-'
      ];
      tableRows.push(availData);
    });

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    const fileName = `relatorio_disponibilidade_${format(currentDate, 'yyyy-MM')}.pdf`;
    doc.save(fileName);
  };

  const functionOptions = Object.values(MinisterialFunction);

  return (
    <>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg h-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Disponibilidades de {format(currentDate, 'MMMM', { locale: ptBR })}</h3>
          {user?.role === UserRole.ADMIN && filteredAvailabilities.length > 0 && (
            <button
              onClick={handleGeneratePDF}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 text-sm rounded-md transition duration-300"
            >
              Gerar PDF
            </button>
          )}
        </div>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {filteredAvailabilities.length > 0 ? (
            filteredAvailabilities.map(availability => {
              const canEdit = user?.role === UserRole.ADMIN || (user?.id === availability.userId && !isMonthValidated);
              return (
                <div key={availability.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700 border-l-4 border-blue-500">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold">{format(parseISO(availability.date), 'dd/MM/yyyy')} - {availability.userName}</p>
                      {availability.observation && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Obs: {availability.observation}</p>}
                      {availability.assignedFunction && <p className="text-sm font-semibold text-green-600 dark:text-green-400 mt-1">Função: {availability.assignedFunction}</p>}
                    </div>
                    {canEdit && (
                      <div className="flex gap-2">
                        {user?.role === UserRole.ADMIN && (
                            <button onClick={() => handleAssignClick(availability)} className="text-blue-500 hover:text-blue-700">Função</button>
                        )}
                        <button onClick={() => deleteAvailability(availability.id)} className="text-red-500 hover:text-red-700">Excluir</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-slate-500 dark:text-slate-400">Nenhuma disponibilidade registrada para este mês.</p>
          )}
        </div>
      </div>
       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Designar Função">
          {selectedAvailability && (
            <div>
              <p className="mb-4">Selecione a função para <strong>{selectedAvailability.userName}</strong> no dia <strong>{format(parseISO(selectedAvailability.date), 'dd/MM/yyyy')}</strong>.</p>
              <select
                value={selectedFunction}
                onChange={(e) => setSelectedFunction(e.target.value as MinisterialFunction)}
                className="w-full p-2 border rounded-md dark:bg-slate-600 dark:border-slate-500"
              >
                {functionOptions.map(func => <option key={func} value={func}>{func}</option>)}
              </select>
              <div className="flex justify-end gap-4 mt-6">
                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancelar</button>
                <button onClick={handleConfirmAssignment} className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">Salvar</button>
              </div>
            </div>
          )}
        </Modal>
    </>
  );
};

export default AvailabilityList;