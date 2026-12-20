import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { apiClient } from '@/lib/apiClient'
import { getErrorMessage } from '@/lib/notify'
import { formatInDisplayTimeZone } from '@/lib/dateTime'

interface AuditLogRow {
  id: string
  actor_id: string | null
  actor_email: string | null
  action: string
  entity_type: string | null
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const envelope = await apiClient.getEnvelope<AuditLogRow[]>(
        '/admin/audit-logs/?page=1&page_size=100',
      )
      setLogs(envelope.data ?? [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load audit logs'))
      setLogs([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">
            Successful admin actions, newest first.
          </p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={isLoading}>
          <RefreshCw className="mr-1 h-4 w-4" /> Refresh
        </Button>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Loading audit logs…
        </p>
      ) : error ? (
        <div className="rounded-lg border border-destructive/40 p-4 text-sm">
          <p className="font-medium text-destructive">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : logs.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No audited admin actions yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-3 py-2 font-medium">When</th>
                <th className="px-3 py-2 font-medium">Actor</th>
                <th className="px-3 py-2 font-medium">Action</th>
                <th className="px-3 py-2 font-medium">Entity</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                    {formatInDisplayTimeZone(log.created_at, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: true,
                    })}
                  </td>
                  <td className="px-3 py-2">{log.actor_email ?? '—'}</td>
                  <td className="px-3 py-2 font-mono text-xs">{log.action}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {log.entity_type}
                    {log.entity_id ? (
                      <span className="block max-w-[220px] truncate font-mono text-xs">
                        {log.entity_id}
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
