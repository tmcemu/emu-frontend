import {useState, useEffect, useRef} from 'react';
import {Button} from '@/shared/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/shared/ui/select';
import {Badge} from '@/shared/ui/badge';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/shared/ui/table';
import {toast} from 'sonner';
import {getNurseAnalyses, createAnalysis} from '@/shared/api/analysis';
import {getApiErrorMessage} from '@/shared/api/base';
import type {Analysis} from '@/entities/analysis/model/types';
import {File, Upload, X, Download} from 'lucide-react';

const ANALYSIS_TYPES = ['ЭКГ', 'ХМЭКГ', 'Спирометрия', 'СМАД'];

const STATUS_CONFIG = {
    pending: {label: 'Ожидает', variant: 'secondary' as const},
    in_progress: {label: 'В процессе', variant: 'default' as const},
    completed: {label: 'Завершен', variant: 'success' as const},
    rejected: {label: 'Отклонен', variant: 'destructive' as const},
};

interface DraftAnalysis {
    analysisType: string;
    studyFile: File | null;
    diaryFile: File | null;
}

export const NurseAnalysisTable = () => {
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [draft, setDraft] = useState<DraftAnalysis | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const studyFileInputRef = useRef<HTMLInputElement>(null);
    const diaryFileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadAnalyses();
    }, []);

    const loadAnalyses = async () => {
        try {
            setIsLoading(true);
            const response = await getNurseAnalyses();
            setAnalyses(response.analyses);
        } catch (error) {
            toast.error(`Ошибка загрузки анализов: ${getApiErrorMessage(error)}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateDraft = () => {
        setDraft({
            analysisType: ANALYSIS_TYPES[0],
            studyFile: null,
            diaryFile: null,
        });
    };

    const handleCancelDraft = () => {
        setDraft(null);
        if (studyFileInputRef.current) studyFileInputRef.current.value = '';
        if (diaryFileInputRef.current) diaryFileInputRef.current.value = '';
    };

    const handleStudyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && draft) {
            setDraft({...draft, studyFile: file});
        }
    };

    const handleDiaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && draft) {
            setDraft({...draft, diaryFile: file});
        }
    };

    const handleSubmit = async () => {
        if (!draft) return;

        if (!draft.studyFile || !draft.diaryFile) {
            toast.error('Необходимо загрузить оба файла');
            return;
        }

        try {
            setIsSubmitting(true);

            await createAnalysis({
                analysis_type: draft.analysisType,
                study_file: draft.studyFile,
                activity_diary_image: draft.diaryFile,
            });

            toast.success('Анализ успешно создан');
            handleCancelDraft();
            await loadAnalyses();
        } catch (error) {
            toast.error(`Не удалось создать анализ: ${getApiErrorMessage(error)}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}.${month}.${year} ${hours}:${minutes}`;
    };

    const hasDraft = draft !== null;

    return (
        <div className="flex flex-col gap-6 p-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Анализы</h1>
                <Button
                    onClick={handleCreateDraft}
                    disabled={hasDraft}
                    className="bg-[#5B7C99] hover:bg-[#5B7C99]/90"
                >
                    Создать анализ
                </Button>
            </div>

            {/* Table */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Дата загрузки</TableHead>
                        <TableHead>Тип</TableHead>
                        <TableHead>Статус</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {/* Draft row */}
                    {draft && (
                        <TableRow>
                            <TableCell>{formatDate(new Date().toISOString())}</TableCell>
                            <TableCell>
                                <Select
                                    value={draft.analysisType}
                                    onValueChange={(value) =>
                                        setDraft({...draft, analysisType: value})
                                    }
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ANALYSIS_TYPES.map((type) => (
                                            <SelectItem key={type} value={type}>
                                                {type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    {/* Study file upload */}
                                    <input
                                        ref={studyFileInputRef}
                                        type="file"
                                        onChange={handleStudyFileChange}
                                        className="hidden"
                                        id="study-file"
                                    />
                                    <label htmlFor="study-file" className="cursor-pointer">
                                        {draft.studyFile ? (
                                            <div className="flex items-center gap-1 text-sm">
                                                <span>{draft.studyFile.name}</span>
                                                <File className="h-4 w-4" />
                                            </div>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <span className="flex items-center gap-1">
                                                    Загрузить исследование
                                                    <Upload className="h-4 w-4" />
                                                </span>
                                            </Button>
                                        )}
                                    </label>

                                    {/* Diary file upload */}
                                    <input
                                        ref={diaryFileInputRef}
                                        type="file"
                                        onChange={handleDiaryFileChange}
                                        className="hidden"
                                        id="diary-file"
                                    />
                                    <label htmlFor="diary-file" className="cursor-pointer">
                                        {draft.diaryFile ? (
                                            <div className="flex items-center gap-1 text-sm">
                                                <span>{draft.diaryFile.name}</span>
                                                <File className="h-4 w-4" />
                                            </div>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <span className="flex items-center gap-1">
                                                    Загрузить дневник
                                                    <Upload className="h-4 w-4" />
                                                </span>
                                            </Button>
                                        )}
                                    </label>

                                    <Button
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className="bg-[#1e4c8f] hover:bg-[#1e4c8f]/90"
                                    >
                                        Отправить
                                    </Button>
                                    <Button
                                        onClick={handleCancelDraft}
                                        variant="ghost"
                                        size="icon"
                                        disabled={isSubmitting}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}

                    {/* Existing analyses */}
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center">
                                Загрузка...
                            </TableCell>
                        </TableRow>
                    ) : analyses.length === 0 && !draft ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center text-muted-foreground">
                                Нет анализов
                            </TableCell>
                        </TableRow>
                    ) : (
                        analyses.map((analysis) => (
                            <TableRow key={analysis.id}>
                                <TableCell>{formatDate(analysis.created_at)}</TableCell>
                                <TableCell>{analysis.analysis_type}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={STATUS_CONFIG[analysis.status].variant}>
                                            {STATUS_CONFIG[analysis.status].label}
                                        </Badge>
                                        {analysis.status !== 'pending' && (
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="sm">
                                                    <Download className="h-4 w-4 mr-1" />
                                                    Исследование
                                                </Button>
                                                <Button variant="ghost" size="sm">
                                                    <Download className="h-4 w-4 mr-1" />
                                                    Дневник
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};
