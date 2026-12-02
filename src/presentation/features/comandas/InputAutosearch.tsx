import { useState } from "react";
import { Input } from "@/presentation/components/forms/Input";

interface InputAutosearchProps<T> {
    optionsArray: T[];
    label: string;
    placeholder?: string;
    onSelect: (option: T) => void;
}

function InputAutosearch<T extends {
    id: string | number;
    name: string;
    idNumber?: string | number;
}>({
    optionsArray,
    label,
    placeholder = "Pesquisar...",
    onSelect
}: InputAutosearchProps<T>) {

    const [busca, setBusca] = useState("");
    const [opcaoSelecionada, setOpcaoSelecionada] = useState<T | null>(null);

    const filteredOptions = optionsArray.filter((option) =>
        option.name.toLowerCase().includes(busca.toLowerCase())
    );

    return (
        <div className="relative space-y-1">

            <label>{label}</label>

            <Input
                type="text"
                placeholder={placeholder}
                value={busca}
                onChange={(e) => {
                    setBusca(e.target.value);
                    setOpcaoSelecionada(null);
                }}
                onClick={() => {
                    if (opcaoSelecionada) {
                        setBusca("");
                        setOpcaoSelecionada(null);
                    }
                }}
                className="w-full"
            />

            {busca && !opcaoSelecionada && (
                <ul className="absolute z-10 w-full p-1 bg-background-secondary border border-background-tertiary rounded-[16px] mt-1 max-h-60 overflow-y-auto">

                    <button
                        type="button"
                        onClick={() => {
                            // Adicionar como convidado
                        }}
                        className="w-full rounded-md font-bold py-3 border-[1px] border-primary-500/30 bg-primary-500/10"
                    >
                        + Adicionar como convidado
                    </button>

                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((option) => (
                            <li key={option.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpcaoSelecionada(option);
                                        setBusca(option.name);
                                        onSelect(option);
                                    }}
                                    className="w-full flex justify-between text-left p-2 hover:bg-background-tertiary"
                                >
                                    {option.name}

                                    <p className="text-white/25">
                                        {option.idNumber
                                            ? `...${String(option.idNumber).slice(-6)}`
                                            : ""}
                                    </p>
                                </button>
                            </li>
                        ))
                    ) : (
                        <li className="p-2 text-sm">
                            Nenhuma opção encontrada.
                        </li>
                    )}

                </ul>
            )}
        </div>
    );
}

export default InputAutosearch;