import { Button } from "@/presentation/components/ui";
import { mockCustomers } from "@/data/mock";
import { mockTables } from "@/data/mock";
import { mockTabs } from "@/data/mock";
import InputAutosearch from "./InputAutosearch";

function ModalComanda () {
    
    return(
        <div className="bg-background-secondary rounded-lg p-6 space-y-4 border border-background-tertiary">
            <h1 className="text-heading-md border-b border-background-tertiary pb-2">Abrir Comanda</h1>
            
            <div>
                <InputAutosearch
                    optionsArray={mockCustomers}
                    label="Cliente:"
                    placeholder="Pesquisar cliente..."
                    onSelect={(customer) => {
                        console.log(customer.id);
                    }}
                />
                <div className="flex gap-4 py-2">
                    <div className="flex flex-col">
                        <label htmlFor="mesa">Mesa</label>
                        <select name="Seletor Mesa" id="mesa" className="w-full px-4 py-2 text-body-md bg-gray-300 text-text-inverse rounded-md font-medium border-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 cursor-pointer">
                            <option value="">Selecione...</option>
                            {mockTables.map((table) => (
                                <option key={table.id} value={table.id}>
                                    {table.name}
                                </option>
                            ))}
                        </select>
                    </div>    
                    <div className="flex flex-col">
                        <label htmlFor="comanda">Comanda</label>
                        <select name="Seletor Comanda" id="comanda" className="w-full px-4 py-2 text-body-md bg-gray-300 text-text-inverse rounded-md font-medium border-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 cursor-pointer">
                            <option value="">Selecione...</option>
                            {mockTabs.map((tab) => (
                                <option key={tab.id} value={tab.id}>
                                    {tab.id}
                                </option>
                            ))}
                        </select>
                    </div>    
                </div>
            </div>

            <div className="flex flex-row gap-3 justify-between">
                <Button
                variant="outline"
                >
                    Cancelar
                </Button>
                <Button
                variant="secondary"
                className="w-full"
                >Cardápio<p className="font-black">→</p></Button>
            </div>
        </div>
    )
}


export default ModalComanda; 