"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StandaloneConfig } from "@/lib/config";

interface ConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (config: StandaloneConfig) => void;
  initialConfig?: StandaloneConfig;
}

export function ConfigDialog({
  open,
  onOpenChange,
  onSave,
  initialConfig,
}: ConfigDialogProps) {
  // Check which fields are set via environment variables (excluding assistantId)
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true";
  const hasEnvDeploymentUrl = !!process.env.NEXT_PUBLIC_DEPLOYMENT_URL;
  const hasEnvLangsmithApiKey = !!process.env.NEXT_PUBLIC_LANGSMITH_API_KEY;

  const [deploymentUrl, setDeploymentUrl] = useState(
    initialConfig?.deploymentUrl || process.env.NEXT_PUBLIC_DEPLOYMENT_URL || "http://0.0.0.0:2024"
  );
  const [assistantId, setAssistantId] = useState(
    initialConfig?.assistantId || process.env.NEXT_PUBLIC_ASSISTANT_ID || "general_agent"
  );
  const [langsmithApiKey, setLangsmithApiKey] = useState(
    initialConfig?.langsmithApiKey || process.env.NEXT_PUBLIC_LANGSMITH_API_KEY || ""
  );
  const [authToken, setAuthToken] = useState(
    initialConfig?.authToken || (isDevMode ? process.env.NEXT_PUBLIC_AUTHORIZATION_TOKEN : "") || ""
  );
  
  // Predefined assistant IDs
  const predefinedAssistants = [
    "general_agent",
    "supervisor_agent",
    "rag_agent",
    "research_agent",
    "doc_agent",
  ];
  
  // Check if current assistantId is custom (not in predefined list)
  const [isCustomAssistant, setIsCustomAssistant] = useState(
    !predefinedAssistants.includes(
      initialConfig?.assistantId || process.env.NEXT_PUBLIC_ASSISTANT_ID || "general_agent"
    )
  );

  useEffect(() => {
    if (open && initialConfig) {
      setDeploymentUrl(initialConfig.deploymentUrl || process.env.NEXT_PUBLIC_DEPLOYMENT_URL || "http://0.0.0.0:2024");
      const newAssistantId = initialConfig.assistantId || process.env.NEXT_PUBLIC_ASSISTANT_ID || "general_agent";
      setAssistantId(newAssistantId);
      setIsCustomAssistant(!predefinedAssistants.includes(newAssistantId));
      setLangsmithApiKey(initialConfig.langsmithApiKey || process.env.NEXT_PUBLIC_LANGSMITH_API_KEY || "");
      setAuthToken(initialConfig.authToken || (isDevMode ? process.env.NEXT_PUBLIC_AUTHORIZATION_TOKEN : "") || "");
    }
  }, [open, initialConfig]);

  const handleAssistantChange = (value: string) => {
    if (value === "custom") {
      setIsCustomAssistant(true);
      setAssistantId("");
    } else {
      setIsCustomAssistant(false);
      setAssistantId(value);
    }
  };

  const handleSave = () => {
    // Only validate fields that aren't set via environment variables
    // assistantId is always required and can override env var
    if ((!hasEnvDeploymentUrl && !deploymentUrl) || !assistantId) {
      alert("Please fill in all required fields");
      return;
    }

    onSave({
      deploymentUrl: hasEnvDeploymentUrl ? undefined : deploymentUrl,
      assistantId: assistantId, // Always save assistantId (can override env var)
      langsmithApiKey: hasEnvLangsmithApiKey ? undefined : (langsmithApiKey || undefined),
      // Only save authToken in dev mode; in production, SSO handles auth
      authToken: isDevMode ? (authToken || undefined) : undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Configuration</DialogTitle>
          <DialogDescription>
            Configure your LangGraph deployment settings. These settings are
            saved in your browser&apos;s local storage.
            {(hasEnvDeploymentUrl || hasEnvLangsmithApiKey) && (
              <span className="mt-2 block text-sm">
                Note: Fields set via environment variables are hidden and cannot be overridden.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {!hasEnvDeploymentUrl && (
            <div className="grid gap-2">
              <Label htmlFor="deploymentUrl">Deployment URL</Label>
              <Input
                id="deploymentUrl"
                placeholder="https://<deployment-url>"
                value={deploymentUrl}
                onChange={(e) => setDeploymentUrl(e.target.value)}
              />
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="assistantId">Assistant ID</Label>
            {!isCustomAssistant ? (
              <Select
                value={assistantId}
                onValueChange={handleAssistantChange}
              >
                <SelectTrigger id="assistantId">
                  <SelectValue placeholder="Select an assistant" />
                </SelectTrigger>
                <SelectContent>
                  {predefinedAssistants.map((agent) => (
                    <SelectItem key={agent} value={agent}>
                      {agent}
                    </SelectItem>
                  ))}
                  <SelectSeparator />
                  <SelectItem value="custom">Custom...</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <div className="flex gap-2">
                <Input
                  id="assistantId"
                  placeholder="Enter custom assistant ID"
                  value={assistantId}
                  onChange={(e) => setAssistantId(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCustomAssistant(false);
                    setAssistantId("general_agent");
                  }}
                >
                  Back
                </Button>
              </div>
            )}
          </div>
          {!hasEnvLangsmithApiKey && (
            <div className="grid gap-2">
              <Label htmlFor="langsmithApiKey">
                LangSmith API Key{" "}
                <span className="text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="langsmithApiKey"
                type="password"
                placeholder="lsv2_pt_..."
                value={langsmithApiKey}
                onChange={(e) => setLangsmithApiKey(e.target.value)}
              />
            </div>
          )}
          {isDevMode && (
            <div className="grid gap-2">
              <Label htmlFor="authToken">
                Authorization Token{" "}
                <span className="text-muted-foreground">(Dev Mode Only)</span>
              </Label>
              <Input
                id="authToken"
                type="password"
                placeholder="Bearer token..."
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
