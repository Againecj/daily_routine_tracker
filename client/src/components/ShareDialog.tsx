import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Share2, Twitter, Facebook, Linkedin, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  weekStart: string;
  stats: {
    totalTasks: number;
    completedTasks: number;
    productivityPercentage: number;
    totalTimeSpent: number; // in minutes
    streak: number;
  };
}

export default function ShareDialog({
  open,
  onOpenChange,
  weekStart,
  stats,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);

  // Generate share text
  const shareText = `Semana de ${format(new Date(weekStart), "d 'de' MMMM", { locale: ptBR })}:
🎯 ${stats.completedTasks}/${stats.totalTasks} tarefas concluídas
📊 ${stats.productivityPercentage}% de produtividade
⏱️ ${Math.round(stats.totalTimeSpent / 60)}h dedicadas
🔥 ${stats.streak} dias consecutivos

Estou a melhorar minha rotina diária com Daily Routine Tracker! #Produtividade #RotinaDigiária`;

  const shareUrl = encodeURIComponent(shareText);
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  // Social media share URLs
  const twitterUrl = `https://twitter.com/intent/tweet?text=${shareUrl}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${shareUrl}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success("Texto copiado para a área de transferência!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Erro ao copiar texto");
    }
  };

  const handleShare = (platform: string) => {
    let url = "";
    switch (platform) {
      case "twitter":
        url = twitterUrl;
        break;
      case "facebook":
        url = facebookUrl;
        break;
      case "linkedin":
        url = linkedinUrl;
        break;
    }

    if (url) {
      window.open(url, "_blank", "width=600,height=400");
      toast.success(`Abrindo ${platform}...`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Partilhar Progresso Semanal
          </DialogTitle>
          <DialogDescription>
            Partilhe seu progresso e inspire outros a melhorarem sua rotina
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Stats Preview */}
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Tarefas Concluídas</p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                    {stats.completedTasks}/{stats.totalTasks}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Produtividade</p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                    {stats.productivityPercentage}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Tempo Dedicado</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {Math.round(stats.totalTimeSpent / 60)}h
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Streak</p>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">
                    {stats.streak}🔥
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Share Text Preview */}
          <div className="space-y-2">
            <Label>Pré-visualização do Texto</Label>
            <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 max-h-40 overflow-y-auto">
              <p className="text-sm text-slate-900 dark:text-white whitespace-pre-wrap font-mono">
                {shareText}
              </p>
            </div>
          </div>

          {/* Copy to Clipboard */}
          <Button
            onClick={handleCopyToClipboard}
            variant="outline"
            className="w-full gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar Texto
              </>
            )}
          </Button>

          {/* Social Media Buttons */}
          <div className="space-y-2">
            <Label>Partilhar em Redes Sociais</Label>
            <div className="grid grid-cols-3 gap-3">
              {/* Twitter */}
              <Button
                onClick={() => handleShare("twitter")}
                className="gap-2 bg-blue-400 hover:bg-blue-500 text-white"
              >
                <Twitter className="w-4 h-4" />
                <span className="hidden sm:inline">Twitter</span>
              </Button>

              {/* Facebook */}
              <Button
                onClick={() => handleShare("facebook")}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Facebook className="w-4 h-4" />
                <span className="hidden sm:inline">Facebook</span>
              </Button>

              {/* LinkedIn */}
              <Button
                onClick={() => handleShare("linkedin")}
                className="gap-2 bg-blue-700 hover:bg-blue-800 text-white"
              >
                <Linkedin className="w-4 h-4" />
                <span className="hidden sm:inline">LinkedIn</span>
              </Button>
            </div>
          </div>

          {/* Close Button */}
          <Button
            onClick={() => onOpenChange(false)}
            variant="outline"
            className="w-full"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
