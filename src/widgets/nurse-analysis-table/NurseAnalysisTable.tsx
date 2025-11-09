import {toast} from 'sonner';
import {File, Upload, X, Download} from 'lucide-react';

import {Button} from '@/shared/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/shared/ui/select';
import {Badge} from '@/shared/ui/badge';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/shared/ui/table';
import {ANALYSIS_TYPES, STATUS_CONFIG, useAnalyses} from '@/entities/analysis/model';
import {useCreateAnalysis, useDraftAnalysis} from '@/features/analysis/create-analysis';
import {formatDate} from '@/shared/lib';
import {downloadStudyFile, downloadActivityDiary, downloadConclusionFile} from '@/shared/api/analysis';

export const NurseAnalysisTable = () => {
    const {analyses, isLoading, reload} = useAnalyses();
    const {create, isSubmitting} = useCreateAnalysis();
    const {
        draft,
        studyFileInputRef,
        diaryFileInputRef,
        createDraft,
        cancelDraft,
        setStudyFile,
        setDiaryFile,
        setAnalysisType,
    } = useDraftAnalysis();

    const handleStudyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setStudyFile(file);
        }
    };

    const handleDiaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setDiaryFile(file);
        }
    };

    const handleSubmit = async () => {
        if (!draft?.studyFile || !draft?.diaryFile) {
            toast.error('Необходимо загрузить оба файла');
            return;
        }

        try {
            await create({
                analysis_type: draft.analysisType,
                study_file: draft.studyFile,
                activity_diary_image: draft.diaryFile,
            });

            toast.success('Анализ успешно создан');
            cancelDraft();
            await reload();
        } catch (error) {
            toast.error('Не удалось создать анализ');
        }
    };

    const handleDownloadStudy = async (analysis_id: number) => {
        try {
            const {blob, filename} = await downloadStudyFile(analysis_id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            toast.error('Не удалось скачать файл исследования');
        }
    };

    const handleDownloadDiary = async (analysis_id: number) => {
        try {
            const {blob, filename} = await downloadActivityDiary(analysis_id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            toast.error('Не удалось скачать дневник активности');
        }
    };

    const handleDownloadConclusion = async (analysis_id: number) => {
        try {
            const {blob, filename} = await downloadConclusionFile(analysis_id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            toast.error('Не удалось скачать заключение');
        }
    };

    const hasDraft = draft !== null;

    return (
        <div className="flex flex-col gap-6 p-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Анализы</h1>
                <Button
                    onClick={createDraft}
                    disabled={hasDraft}
                    className="bg-[#1e4c8f] hover:bg-[#1a4380] disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    Создать анализ
                </Button>
            </div>

            {/* Table */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Дата загрузки</TableHead>
                        <TableHead>Тип</TableHead>
                        <TableHead>Статус</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {/* Draft row */}
                    {draft && (
                        <TableRow>
                            <TableCell>—</TableCell>
                            <TableCell>{formatDate(new Date().toISOString())}</TableCell>
                            <TableCell>
                                <Select
                                    value={draft.analysisType}
                                    onValueChange={setAnalysisType}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue/>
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
                                                <File className="h-4 w-4"/>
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
                                                    <Upload className="h-4 w-4"/>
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
                                                <File className="h-4 w-4"/>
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
                                                    <Upload className="h-4 w-4"/>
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
                                        onClick={cancelDraft}
                                        variant="ghost"
                                        size="icon"
                                        disabled={isSubmitting}
                                    >
                                        <X className="h-4 w-4"/>
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}

                    {/* Existing analyses */}
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center">
                                Загрузка...
                            </TableCell>
                        </TableRow>
                    ) : analyses.length === 0 && !draft ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground">
                                Нет анализов
                            </TableCell>
                        </TableRow>
                    ) : (
                        analyses.map((analysis) => {
                            const statusConfig = STATUS_CONFIG[analysis.status] || STATUS_CONFIG.pending;
                            return (
                                <TableRow key={analysis.id}>
                                    <TableCell>{analysis.id}</TableCell>
                                    <TableCell>{formatDate(analysis.created_at)}</TableCell>
                                    <TableCell>{analysis.analysis_type}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={statusConfig.variant}>
                                                {statusConfig.label}
                                            </Badge>
                                            {analysis.status !== 'pending' && (
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownloadStudy(analysis.id)}
                                                    >
                                                        <Download className="h-4 w-4 mr-1"/>
                                                        Исследование
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownloadDiary(analysis.id)}
                                                    >
                                                        <Download className="h-4 w-4 mr-1"/>
                                                        Дневник
                                                    </Button>
                                                </div>
                                            )}
                                            {analysis.status === 'completed' && analysis.conclusion_file_fid && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDownloadConclusion(analysis.id)}
                                                >
                                                    <Download className="h-4 w-4 mr-1"/>
                                                    Результат
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </div>
    );
};
