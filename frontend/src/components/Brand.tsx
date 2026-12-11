import { FileSearch } from 'lucide-react';

interface BrandProps {
    small?: boolean;
}

export default function Brand({ small = false }: BrandProps) {
    return (
        <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
                <FileSearch size={19} />
            </div>
            <span
                className={`${small ? 'text-lg' : 'text-xl'} font-semibold tracking-tight`}
            >
                DocuMind
            </span>
        </div>
    );
}
