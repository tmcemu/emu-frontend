import {useState, useRef} from 'react';
import {toast} from 'sonner';
import {Download, Upload, Loader2} from 'lucide-react';

import {Button} from '@/shared/ui/button';
import {Badge} from '@/shared/ui/badge';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/shared/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from '@/shared/ui/dialog';
import {Textarea} from '@/shared/ui/textarea';
import {STATUS_CONFIG, useDoctorAnalyses, type Analysis} from '@/entities/analysis/model';
import {useTakeAnalysis} from '@/features/analysis/take-analysis';
import {useCompleteAnalysis} from '@/features/analysis/complete-analysis';
import {useRejectAnalysis} from '@/features/analysis/reject-analysis';
import {formatDate} from '@/shared/lib';
import {downloadStudyFile, downloadActivityDiary} from '@/shared/api/analysis';

export const DoctorAnalysisTable = () => {
    const {analyses, isLoading, reload} = useDoctorAnalyses();
    const {take} = useTakeAnalysis();
    const {complete, isSubmitting} = useCompleteAnalysis();
    const {reject} = useRejectAnalysis();

    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [rejectComment, setRejectComment] = useState('');
    const [selectedAnalysisId, setSelectedAnalysisId] = useState<number | null>(null);
    const conclusionFileInputRefs = useRef<{[key: number]: HTMLInputElement | null}>({});
    const [conclusionFiles, setConclusionFiles] = useState<{[key: number]: File}>({});
    const [downloadingStudyIds, setDownloadingStudyIds] = useState<Set<number>>(new Set());
    const [downloadingDiaryIds, setDownloadingDiaryIds] = useState<Set<number>>(new Set());

    const handleTakeAnalysis = async (analysisId: number) => {
        try {
            await take({analysis_id: analysisId});
            toast.success('Анализ взят в работу');
            await reload();
        } catch (error) {
            toast.error('Не удалось взять анализ в работу');
        }
    };

    const handleConclusionFileChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        analysisId: number
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            setConclusionFiles((prev) => ({...prev, [analysisId]: file}));
        }
    };

    const handleCompleteAnalysis = async (analysisId: number) => {
        const conclusionFile = conclusionFiles[analysisId];
        if (!conclusionFile) {
            toast.error('Необходимо загрузить файл заключения');
            return;
        }

        try {
            await complete({analysis_id: analysisId, conclusion_file: conclusionFile});
            toast.success('Анализ успешно завершен');
            setConclusionFiles((prev) => {
                const updated = {...prev};
                delete updated[analysisId];
                return updated;
            });
            await reload();
        } catch (error) {
            toast.error('Не удалось завершить анализ');
        }
    };

    const openRejectDialog = (analysisId: number) => {
        setSelectedAnalysisId(analysisId);
        setRejectComment('');
        setIsRejectDialogOpen(true);
    };

    const handleRejectAnalysis = async () => {
        if (!selectedAnalysisId) return;
        if (!rejectComment.trim()) {
            toast.error('Необходимо указать причину возврата');
            return;
        }

        try {
            await reject({
                analysis_id: selectedAnalysisId,
                rejection_comment: rejectComment,
            });
            toast.success('Анализ возвращен на переустановку');
            setIsRejectDialogOpen(false);
            setRejectComment('');
            setSelectedAnalysisId(null);
            await reload();
        } catch (error) {
            toast.error('Не удалось вернуть анализ');
        }
    };

    const handleDownloadStudy = async (analysis_id: number) => {
        setDownloadingStudyIds((prev) => new Set(prev).add(analysis_id));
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
        } finally {
            setDownloadingStudyIds((prev) => {
                const next = new Set(prev);
                next.delete(analysis_id);
                return next;
            });
        }
    };

    const handleDownloadDiary = async (analysis_id: number) => {
        setDownloadingDiaryIds((prev) => new Set(prev).add(analysis_id));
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
        } finally {
            setDownloadingDiaryIds((prev) => {
                const next = new Set(prev);
                next.delete(analysis_id);
                return next;
            });
        }
    };

    const renderActions = (analysis: Analysis) => {
        switch (analysis.status) {
            case 'pending':
                return (
                    <Button
                        onClick={() => handleTakeAnalysis(analysis.id)}
                        size="sm"
                        className="bg-[#1e4c8f] hover:bg-[#1e4c8f]/90 ml-10"
                    >
                        Взять в работу
                    </Button>
                );

            case 'in_work':
                return (
                    <div className="flex items-center gap-8 flex-wrap ml-10">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadStudy(analysis.id)}
                            disabled={downloadingStudyIds.has(analysis.id)}
                        >
                            {downloadingStudyIds.has(analysis.id) ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-1 animate-spin"/>
                                    Загрузка...
                                </>
                            ) : (
                                <>
                                    <Download className="h-4 w-4 mr-1"/>
                                    Скачать исследование
                                </>
                            )}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadDiary(analysis.id)}
                            disabled={downloadingDiaryIds.has(analysis.id)}
                        >
                            {downloadingDiaryIds.has(analysis.id) ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-1 animate-spin"/>
                                    Загрузка...
                                </>
                            ) : (
                                <>
                                    <Download className="h-4 w-4 mr-1"/>
                                    Скачать дневник
                                </>
                            )}
                        </Button>

                        {/* Conclusion file upload */}
                        <input
                            ref={(el) => {
                                conclusionFileInputRefs.current[analysis.id] = el;
                            }}
                            type="file"
                            onChange={(e) => handleConclusionFileChange(e, analysis.id)}
                            className="hidden"
                            id={`conclusion-file-${analysis.id}`}
                            accept=".pdf,.doc,.docx"
                        />
                        <label
                            htmlFor={`conclusion-file-${analysis.id}`}
                            className="cursor-pointer"
                        >
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                            >
                                <span className="flex items-center gap-1">
                                    {conclusionFiles[analysis.id] ? (
                                        <span className="text-sm">
                                            {conclusionFiles[analysis.id].name}
                                        </span>
                                    ) : (
                                        <>
                                            <Upload className="h-4 w-4"/>
                                            Загрузить заключение
                                        </>
                                    )}
                                </span>
                            </Button>
                        </label>

                        <Button
                            onClick={() => handleCompleteAnalysis(analysis.id)}
                            size="sm"
                            className="bg-[#1e4c8f] hover:bg-[#1e4c8f]/90"
                            disabled={isSubmitting || !conclusionFiles[analysis.id]}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Загрузка...
                                </>
                            ) : (
                                'Отправить'
                            )}
                        </Button>
                        <Button
                            onClick={() => openRejectDialog(analysis.id)}
                            size="sm"
                            className="bg-red-600 hover:bg-red-600/90"
                        >
                            Возврат
                        </Button>
                    </div>
                );

            case 'rejected':
                return (
                    <div className="text-sm text-red-600 ml-10">
                        Причина: {analysis.rejection_comment}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col gap-6 p-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Анализы</h1>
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
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center">
                                Загрузка...
                            </TableCell>
                        </TableRow>
                    ) : analyses.length === 0 ? (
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
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge variant={statusConfig.variant}>
                                                {statusConfig.label}
                                            </Badge>
                                            {renderActions(analysis)}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>

            {/* Reject Dialog */}
            <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Причина возврата</DialogTitle>
                        <DialogDescription>
                            Опишите причину возврата исследования
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={rejectComment}
                        onChange={(e) => setRejectComment(e.target.value)}
                        placeholder="Опишите причину возврата исследования"
                        rows={4}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                            Отмена
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleRejectAnalysis}
                            disabled={!rejectComment.trim()}
                        >
                            Возврат на переустановку
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};
