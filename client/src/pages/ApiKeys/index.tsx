import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  Key,
  Plus,
  Copy,
  Check,
  Shield,
  Trash2,
  Edit2,
  RefreshCw,
  Power,
  Sliders,
  Info,
} from "lucide-react";
import { useApiKeys } from "../../hooks/useApiKeys";
import { useUiStore } from "../../store/ui.store";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { ApiKey } from "../../types";
import { RATE_LIMIT_ALGORITHMS } from "../../constants/algorithms";

const keyFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  maxTokens: z.number().min(1, { message: "Rate limit must be at least 1 token" }),
  refillRate: z.number().min(1, { message: "Refill rate must be at least 1 token/sec" }),
  algorithm: z.enum(["TOKEN_BUCKET", "FIXED_WINDOW", "SLIDING_WINDOW", "LEAKY_BUCKET"]),
});

type KeyFormValues = z.infer<typeof keyFormSchema>;

export default function ApiKeys() {
  const {
    apiKeys,
    isLoading,
    isError,
    createKey,
    updateKey,
    revokeKey,
    refetchKeys,
  } = useApiKeys();

  const { apiKeyModalOpen, setApiKeyModalOpen } = useUiStore();
  const [createdKeyData, setCreatedKeyData] = useState<string | null>(null);
  const [showCreatedDialog, setShowCreatedDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  // Modal / Confirm States
  const [editingKey, setEditingKey] = useState<ApiKey | null>(null);
  const [revokingKey, setRevokingKey] = useState<ApiKey | null>(null);
  const [togglingKey, setTogglingKey] = useState<ApiKey | null>(null);

  // Form hooks
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<KeyFormValues>({
    resolver: zodResolver(keyFormSchema),
    defaultValues: {
      name: "",
      maxTokens: 100,
      refillRate: 10,
      algorithm: "TOKEN_BUCKET",
    },
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    control: controlEdit,
    watch: watchEdit,
    formState: { errors: errorsEdit, isSubmitting: isSubmittingEdit },
  } = useForm<KeyFormValues>({
    resolver: zodResolver(keyFormSchema),
    defaultValues: {
      name: "",
      maxTokens: 100,
      refillRate: 10,
      algorithm: "TOKEN_BUCKET",
    },
  });

  const currentAlgorithm = watch("algorithm");
  const selectedAlgoOption = RATE_LIMIT_ALGORITHMS.find((a) => a.value === currentAlgorithm) || RATE_LIMIT_ALGORITHMS[0];
  
  const currentAlgorithmEdit = watchEdit("algorithm");
  const selectedAlgoOptionEdit = RATE_LIMIT_ALGORITHMS.find((a) => a.value === currentAlgorithmEdit) || RATE_LIMIT_ALGORITHMS[0];

  const handleCreate = async (data: KeyFormValues) => {
    try {
      const response = await createKey(data);
      if (response.success && response.data?.apiKey) {
        setCreatedKeyData(response.data.apiKey.apikey);
        setShowCreatedDialog(true);
        setApiKeyModalOpen(false);
        reset();
      }
    } catch (err) {
      console.log(err)
      // toast notification handled by hook
    }
  };

  const handleEditInit = (key: ApiKey) => {
    setEditingKey(key);
    resetEdit({
      name: key.name,
      maxTokens: key.maxTokens,
      refillRate: key.refillRate,
      algorithm: key.algorithm || "TOKEN_BUCKET",
    });
  };

  const handleEditSubmit = async (data: KeyFormValues) => {
    if (!editingKey) return;
    try {
      await updateKey({
        id: editingKey.id,
        payload: data,
      });
      setEditingKey(null);
      resetEdit();
    } catch (err) {
      console.log(err)
      // Error handled by useApiKeys hook
    }
  };

  const handleStatusToggle = async () => {
    if (!togglingKey) return;
    try {
      await updateKey({
        id: togglingKey.id,
        payload: { isActive: !togglingKey.isActive },
      });
      toast.success(
        `API Key "${togglingKey.name}" has been ${togglingKey.isActive ? "disabled" : "enabled"}.`
      );
    } catch (err) {
      console.log(err)
      // Error handled by hook
    } finally {
      setTogglingKey(null);
    }
  };

  const handleRevoke = async () => {
    if (!revokingKey) return;
    try {
      await revokeKey(revokingKey.id);
    } catch (err) {
      console.log(err)
    } finally {
      setRevokingKey(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("API key copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
        <ErrorState onRetry={refetchKeys} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            API Keys
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Generate and manage API keys to authenticate and rate limit client integrations.
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="icon" onClick={() => refetchKeys()} className="h-9 w-9 flex-shrink-0" disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isLoading ? "animate-spin" : ""}`} />
          </Button>
          <Button onClick={() => setApiKeyModalOpen(true)} className="gap-1.5 h-9 w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Generate Key
          </Button>
        </div>
      </div>

      {/* Main content grid */}
      <div className="space-y-6">
        {isLoading && apiKeys.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="animate-pulse bg-card/65 border-border/80">
                <CardHeader className="space-y-2">
                  <div className="h-4 w-28 bg-muted rounded" />
                  <div className="h-3 w-40 bg-muted rounded" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-8 w-full bg-muted rounded" />
                  <div className="h-3 w-32 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : apiKeys.length === 0 ? (
          <div className="border border-border/80 rounded-xl bg-card/35 p-12 backdrop-blur-xl">
            <EmptyState
              title="No API Keys Generated"
              description="Create your first API key to start making rate-limited client requests."
              icon={<Key className="h-8 w-8" />}
              action={
                <Button onClick={() => setApiKeyModalOpen(true)} className="gap-1.5">
                  <Plus className="h-4 w-4" /> Create Key
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apiKeys.map((key) => {
              const algoOption = RATE_LIMIT_ALGORITHMS.find((a) => a.value === key.algorithm) || RATE_LIMIT_ALGORITHMS[0];
              return (
                <Card
                  key={key.id}
                  className={`backdrop-blur-xl bg-card/60 border-border/80 hover:border-border transition-all duration-300 relative group overflow-hidden ${
                    !key.isActive ? "opacity-60" : ""
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <CardTitle className="text-base font-semibold leading-none truncate max-w-[160px]" title={key.name}>
                          {key.name}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Created {new Date(key.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <Badge
                          variant={key.isActive ? "outline" : "secondary"}
                          className={
                            key.isActive
                              ? "bg-emerald-500/5 text-emerald-500 border-emerald-500/20 text-[10px]"
                              : "bg-muted text-muted-foreground text-[10px]"
                          }
                        >
                          {key.isActive ? "Active" : "Disabled"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Truncated Key Display */}
                    <div className="p-2.5 rounded-lg border border-border/50 bg-muted/30 font-mono text-xs flex justify-between items-center text-muted-foreground select-none">
                      <span>sk_••••••••••••••••••••</span>
                      <Badge variant="outline" className="text-[10px] font-normal py-0">
                        Secret
                      </Badge>
                    </div>

                    {/* Limit parameters */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="space-y-1 p-2 rounded-lg border border-border/40 bg-accent/10 flex flex-col justify-between">
                        <span className="text-muted-foreground font-semibold text-[10px]">
                          Algorithm
                        </span>
                        <Badge variant="outline" className={`${algoOption.colorClass} text-[9px] py-0 px-1 w-fit mt-1 border`}>
                          {algoOption.label}
                        </Badge>
                      </div>
                      <div className="space-y-1 p-2 rounded-lg border border-border/40 bg-accent/10 flex flex-col justify-between">
                        <span className="text-muted-foreground font-semibold flex items-center gap-1 text-[10px]">
                          <Sliders className="h-3 w-3" /> Max Tokens
                        </span>
                        <p className="font-bold text-xs text-foreground mt-1">{key.maxTokens}</p>
                      </div>
                      <div className="space-y-1 p-2 rounded-lg border border-border/40 bg-accent/10 flex flex-col justify-between">
                        <span className="text-muted-foreground font-semibold flex items-center gap-1 text-[10px]">
                          <RefreshCw className="h-3 w-3" /> Refill Rate
                        </span>
                        <p className="font-bold text-xs text-foreground mt-1">{key.refillRate}/s</p>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-2 border-t border-border/30 bg-accent/5 gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setTogglingKey(key)}
                      className="h-8 text-xs font-semibold text-muted-foreground hover:text-foreground"
                      title={key.isActive ? "Disable Key" : "Enable Key"}
                    >
                      <Power className={`h-3.5 w-3.5 mr-1 ${key.isActive ? "text-rose-500" : "text-emerald-500"}`} />
                      {key.isActive ? "Disable" : "Enable"}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditInit(key)}
                      className="h-8 text-xs font-semibold text-muted-foreground hover:text-foreground"
                    >
                      <Edit2 className="h-3.5 w-3.5 mr-1 text-primary" />
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRevokingKey(key)}
                      className="h-8 text-xs font-semibold text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Revoke
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE KEY DIALOG */}
      <Dialog open={apiKeyModalOpen} onOpenChange={setApiKeyModalOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/80">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold tracking-tight">Generate API Key</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1">
              Create an API key with custom rate limits.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleCreate)} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="name">Key Name</Label>
              <Input
                id="name"
                placeholder="e.g. Production Frontend"
                {...register("name")}
                disabled={isSubmitting}
              />
              {errors.name && (
                <p className="text-xs text-destructive mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxTokens">Max Tokens Limit</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  placeholder="100"
                  {...register("maxTokens", { valueAsNumber: true })}
                  disabled={isSubmitting}
                />
                {errors.maxTokens && (
                  <p className="text-xs text-destructive mt-1">{errors.maxTokens.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="refillRate">Refill Rate (tokens/sec)</Label>
                <Input
                  id="refillRate"
                  type="number"
                  placeholder="10"
                  {...register("refillRate", { valueAsNumber: true })}
                  disabled={isSubmitting}
                />
                {errors.refillRate && (
                  <p className="text-xs text-destructive mt-1">{errors.refillRate.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Rate Limiting Algorithm</Label>
              <Controller
                control={control}
                name="algorithm"
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-2">
                    {RATE_LIMIT_ALGORITHMS.map((algo) => {
                      const isSelected = field.value === algo.value;
                      return (
                        <button
                          key={algo.value}
                          type="button"
                          onClick={() => field.onChange(algo.value)}
                          className={`flex flex-col items-start text-left p-2.5 rounded-lg border transition-all duration-200 cursor-pointer select-none ${
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-border bg-card hover:bg-accent/40"
                          }`}
                        >
                          <span className="font-bold text-xs text-foreground">{algo.label}</span>
                          <span className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{algo.description}</span>
                          <span className={`text-[9px] mt-1.5 font-bold px-1.5 py-0.5 rounded border ${algo.colorClass}`}>
                            {algo.recommended}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            </div>

            <div className="p-3 bg-muted/40 border border-border/60 rounded-lg text-[11px] leading-relaxed text-muted-foreground flex gap-2">
              <Info className="h-4 w-4 flex-shrink-0 text-amber-500 mt-0.5" />
              <span>
                <strong>{selectedAlgoOption.label}:</strong> {selectedAlgoOption.description}. {selectedAlgoOption.recommended}.
              </span>
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setApiKeyModalOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Generate Key"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT KEY DIALOG */}
      <Dialog open={!!editingKey} onOpenChange={(open) => !open && setEditingKey(null)}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/80">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold tracking-tight">Modify API Key Settings</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1">
              Update rate limits or key descriptions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitEdit(handleEditSubmit)} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Key Name</Label>
              <Input
                id="edit-name"
                placeholder="e.g. Production Frontend"
                {...registerEdit("name")}
                disabled={isSubmittingEdit}
              />
              {errorsEdit.name && (
                <p className="text-xs text-destructive mt-1">{errorsEdit.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-maxTokens">Max Tokens Limit</Label>
                <Input
                  id="edit-maxTokens"
                  type="number"
                  placeholder="100"
                  {...registerEdit("maxTokens", { valueAsNumber: true })}
                  disabled={isSubmittingEdit}
                />
                {errorsEdit.maxTokens && (
                  <p className="text-xs text-destructive mt-1">{errorsEdit.maxTokens.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-refillRate">Refill Rate (tokens/sec)</Label>
                <Input
                  id="edit-refillRate"
                  type="number"
                  placeholder="10"
                  {...registerEdit("refillRate", { valueAsNumber: true })}
                  disabled={isSubmittingEdit}
                />
                {errorsEdit.refillRate && (
                  <p className="text-xs text-destructive mt-1">{errorsEdit.refillRate.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Rate Limiting Algorithm</Label>
              <Controller
                control={controlEdit}
                name="algorithm"
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-2">
                    {RATE_LIMIT_ALGORITHMS.map((algo) => {
                      const isSelected = field.value === algo.value;
                      return (
                        <button
                          key={algo.value}
                          type="button"
                          onClick={() => field.onChange(algo.value)}
                          className={`flex flex-col items-start text-left p-2.5 rounded-lg border transition-all duration-200 cursor-pointer select-none ${
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-border bg-card hover:bg-accent/40"
                          }`}
                        >
                          <span className="font-bold text-xs text-foreground">{algo.label}</span>
                          <span className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{algo.description}</span>
                          <span className={`text-[9px] mt-1.5 font-bold px-1.5 py-0.5 rounded border ${algo.colorClass}`}>
                            {algo.recommended}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            </div>

            <div className="p-3 bg-muted/40 border border-border/60 rounded-lg text-[11px] leading-relaxed text-muted-foreground flex gap-2">
              <Info className="h-4 w-4 flex-shrink-0 text-amber-500 mt-0.5" />
              <span>
                <strong>{selectedAlgoOptionEdit.label}:</strong> {selectedAlgoOptionEdit.description}. {selectedAlgoOptionEdit.recommended}.
              </span>
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingKey(null)}
                disabled={isSubmittingEdit}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmittingEdit}>
                {isSubmittingEdit ? "Updating..." : "Save Settings"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ONE-TIME SECRET DISPLAY DIALOG */}
      <Dialog open={showCreatedDialog} onOpenChange={setShowCreatedDialog}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/80">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold tracking-tight text-emerald-500">API Key Generated</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-2">
              For security, this key is only displayed **ONCE**. Copy it immediately. You will not be able to retrieve it again.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="p-3.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 font-mono text-xs break-all flex justify-between items-center text-foreground font-semibold relative">
              <span className="pr-12">{createdKeyData}</span>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => createdKeyData && handleCopy(createdKeyData)}
                className="h-8 w-8 absolute right-3 top-3 flex-shrink-0"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>

            <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-lg text-xs leading-relaxed text-rose-500 flex gap-2">
              <Shield className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Warning:</strong> Keep this API key secure. It holds permissions to authenticate calls through the rate-limiting buckets under your account quota.
              </span>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button className="w-full" onClick={() => setShowCreatedDialog(false)}>
              I Have Saved This Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* TOGGLE CONFIRMATION */}
      <ConfirmationDialog
        open={!!togglingKey}
        onOpenChange={(open) => !open && setTogglingKey(null)}
        title={togglingKey?.isActive ? "Disable API Key" : "Enable API Key"}
        description={`Are you sure you want to ${
          togglingKey?.isActive ? "disable" : "enable"
        } the API Key "${togglingKey?.name}"? Client requests using this key will be ${
          togglingKey?.isActive ? "denied" : "allowed again"
        }.`}
        confirmText={togglingKey?.isActive ? "Disable" : "Enable"}
        confirmVariant={togglingKey?.isActive ? "destructive" : "default"}
        onConfirm={handleStatusToggle}
      />

      {/* REVOKE (DELETE) CONFIRMATION */}
      <ConfirmationDialog
        open={!!revokingKey}
        onOpenChange={(open) => !open && setRevokingKey(null)}
        title="Revoke API Key"
        description={`Are you sure you want to revoke the API Key "${revokingKey?.name}"? This action is permanent and CANNOT be undone. Any applications using this key will immediately fail to authenticate.`}
        confirmText="Revoke Permanent"
        confirmVariant="destructive"
        onConfirm={handleRevoke}
      />
    </div>
  );
}
