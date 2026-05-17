import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Cpu, Wifi, Plus, Trash2, RefreshCw, Activity,
  Thermometer, Droplets, Wind, Zap, CheckCircle, XCircle, Clock,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Device {
  id: string;
  name: string;
  type: "ESP8266" | "ESP32";
  ip: string;
  mqttTopic: string;
  enabled: boolean;
  addedAt: string;
  lastSeen?: string;
  status: "online" | "offline" | "unknown";
  readings?: {
    temperature?: number;
    humidity?: number;
    gasLevel?: number;
    voltage?: number;
  };
}

function loadDevices(userId: string): Device[] {
  try {
    const raw = localStorage.getItem(`harvestCycle_devices_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDevices(userId: string, devices: Device[]) {
  localStorage.setItem(`harvestCycle_devices_${userId}`, JSON.stringify(devices));
}

const STATUS_COLORS: Record<Device["status"], string> = {
  online: "text-green-500",
  offline: "text-destructive",
  unknown: "text-muted-foreground",
};

const STATUS_ICONS: Record<Device["status"], React.ElementType> = {
  online: CheckCircle,
  offline: XCircle,
  unknown: Clock,
};

// ─── Simulated live readings ───────────────────────────────────────────────────
function simulateReadings(): Device["readings"] {
  return {
    temperature: +(35 + Math.random() * 20).toFixed(1),
    humidity: +(40 + Math.random() * 40).toFixed(1),
    gasLevel: +(Math.random() * 80).toFixed(1),
    voltage: +(3.2 + Math.random() * 0.8).toFixed(2),
  };
}

// ─── Sensor Display Card ──────────────────────────────────────────────────────
function ReadingBadge({ icon: Icon, label, value, unit }: { icon: React.ElementType; label: string; value?: number; unit: string }) {
  return (
    <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-xs font-semibold text-foreground ml-auto">
        {value !== undefined ? `${value} ${unit}` : "—"}
      </span>
    </div>
  );
}

// ─── Device Card ───────────────────────────────────────────────────────────────
function DeviceCard({
  device,
  onToggle,
  onDelete,
  onRefresh,
}: {
  device: Device;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onRefresh: (id: string) => void;
}) {
  const StatusIcon = STATUS_ICONS[device.status];
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" />
            <div>
              <CardTitle className="text-sm">{device.name}</CardTitle>
              <CardDescription className="text-xs">{device.type} · {device.ip}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1 text-xs font-medium ${STATUS_COLORS[device.status]}`}>
              <StatusIcon className="h-3.5 w-3.5" />
              {device.status}
            </div>
            <Switch checked={device.enabled} onCheckedChange={() => onToggle(device.id)} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground font-mono">Topic: {device.mqttTopic}</p>
        {device.readings && device.enabled && (
          <div className="grid grid-cols-2 gap-2">
            <ReadingBadge icon={Thermometer} label="Temp" value={device.readings.temperature} unit="°C" />
            <ReadingBadge icon={Droplets} label="Humidity" value={device.readings.humidity} unit="%" />
            <ReadingBadge icon={Wind} label="Gas" value={device.readings.gasLevel} unit="ppm" />
            <ReadingBadge icon={Zap} label="Voltage" value={device.readings.voltage} unit="V" />
          </div>
        )}
        {!device.enabled && (
          <p className="text-xs text-muted-foreground italic">Device monitoring disabled.</p>
        )}
        <div className="flex items-center justify-between pt-1">
          {device.lastSeen && (
            <p className="text-xs text-muted-foreground">Last seen: {device.lastSeen}</p>
          )}
          <div className="flex gap-2 ml-auto">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onRefresh(device.id)}>
              <RefreshCw className="h-3 w-3" /> Refresh
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive gap-1" onClick={() => onDelete(device.id)}>
              <Trash2 className="h-3 w-3" /> Remove
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
const DashboardDevices = () => {
  const { user } = useAuth();
  const userId = user?.id ?? "guest";

  const [devices, setDevices] = useState<Device[]>(() => loadDevices(userId));
  const [showForm, setShowForm] = useState(false);
  const [mqttBroker, setMqttBroker] = useState(() =>
    localStorage.getItem(`harvestCycle_mqtt_${userId}`) ?? "mqtt://broker.hivemq.com"
  );

  const [form, setForm] = useState({
    name: "",
    type: "ESP32" as Device["type"],
    ip: "",
    mqttTopic: "harvestcycle/sensors",
  });

  const persistDevices = (updated: Device[]) => {
    setDevices(updated);
    saveDevices(userId, updated);
  };

  const handleAdd = () => {
    if (!form.name || !form.ip) {
      toast.error("Device name and IP address are required.");
      return;
    }
    const newDevice: Device = {
      id: crypto.randomUUID(),
      name: form.name,
      type: form.type,
      ip: form.ip,
      mqttTopic: form.mqttTopic,
      enabled: true,
      addedAt: new Date().toLocaleDateString("en-ET"),
      lastSeen: "Just now",
      status: "online",
      readings: simulateReadings(),
    };
    persistDevices([...devices, newDevice]);
    setForm({ name: "", type: "ESP32", ip: "", mqttTopic: "harvestcycle/sensors" });
    setShowForm(false);
    toast.success(`${form.type} device "${form.name}" added.`);
  };

  const handleToggle = (id: string) => {
    persistDevices(devices.map((d) =>
      d.id === id ? { ...d, enabled: !d.enabled, status: (!d.enabled ? "online" : "offline") as Device["status"] } : d
    ));
  };

  const handleDelete = (id: string) => {
    persistDevices(devices.filter((d) => d.id !== id));
    toast.success("Device removed.");
  };

  const handleRefresh = (id: string) => {
    persistDevices(devices.map((d) =>
      d.id === id
        ? { ...d, lastSeen: "Just now", status: "online" as Device["status"], readings: simulateReadings() }
        : d
    ));
    toast.success("Readings refreshed.");
  };

  const handleSaveMqtt = () => {
    localStorage.setItem(`harvestCycle_mqtt_${userId}`, mqttBroker);
    toast.success("MQTT broker settings saved.");
  };

  const onlineCount = devices.filter((d) => d.status === "online" && d.enabled).length;

  return (
    <DashboardLayout>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Device Manager</h1>
        <p className="text-sm text-muted-foreground">Connect and monitor your ESP8266 / ESP32 IoT sensors.</p>
      </div>

      {/* Overview chips */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Total Devices", value: String(devices.length), icon: Cpu },
          { label: "Online", value: String(onlineCount), icon: Wifi },
          { label: "Monitoring Active", value: devices.filter(d => d.enabled).length > 0 ? "Yes" : "No", icon: Activity },
        ].map((s) => (
          <Card key={s.label} className="shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MQTT Broker Card */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Wifi className="h-4 w-4 text-primary" />MQTT Broker</CardTitle>
          <CardDescription>Set the broker your ESP devices connect to for telemetry.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label>Broker URL</Label>
            <Input
              value={mqttBroker}
              onChange={(e) => setMqttBroker(e.target.value)}
              placeholder="mqtt://broker.hivemq.com"
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Popular free brokers: <code>broker.hivemq.com</code>, <code>test.mosquitto.org</code>
            </p>
          </div>
          <Button onClick={handleSaveMqtt} size="sm">Save Broker</Button>
        </CardContent>
      </Card>

      {/* Device List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Connected Devices</h2>
          <Button size="sm" className="gap-1.5" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" /> Add Device
          </Button>
        </div>

        {/* Add Device Form */}
        {showForm && (
          <Card className="shadow-sm mb-4 border-primary/30">
            <CardHeader>
              <CardTitle className="text-sm">Register New Device</CardTitle>
              <CardDescription>Enter your ESP8266 or ESP32 connection details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Device Name</Label>
                  <Input placeholder="e.g. Digester Sensor 1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Device Type</Label>
                  <div className="flex gap-2">
                    {(["ESP32", "ESP8266"] as Device["type"][]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setForm({ ...form, type: t })}
                        className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          form.type === t ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>IP Address / Hostname</Label>
                  <Input placeholder="e.g. 192.168.1.42" value={form.ip} onChange={(e) => setForm({ ...form, ip: e.target.value })} className="font-mono" />
                </div>
                <div className="space-y-1.5">
                  <Label>MQTT Topic</Label>
                  <Input placeholder="harvestcycle/sensors" value={form.mqttTopic} onChange={(e) => setForm({ ...form, mqttTopic: e.target.value })} className="font-mono" />
                </div>
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                On your device, use <code className="bg-muted px-1 rounded">PubSubClient</code> library and connect to <em>{mqttBroker}</em> publishing to the topic above.
              </p>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAdd}>Connect Device</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {devices.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border rounded-xl">
            <Cpu className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">No devices registered yet</p>
            <p className="text-xs text-muted-foreground mt-1">Click "Add Device" to connect your first ESP8266 or ESP32.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {devices.map((d) => (
              <DeviceCard key={d.id} device={d} onToggle={handleToggle} onDelete={handleDelete} onRefresh={handleRefresh} />
            ))}
          </div>
        )}
      </div>

      {/* Firmware hint */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Cpu className="h-4 w-4 text-primary" />Firmware Setup Guide</CardTitle>
          <CardDescription>Quickstart snippet for your ESP device</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted rounded-lg p-4 text-xs font-mono overflow-x-auto whitespace-pre-wrap text-foreground">
{`// ESP32/ESP8266 – HarvestCycle Sensor Firmware
#include <WiFi.h>              // ESP8266WiFi.h for ESP8266
#include <PubSubClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

const char* ssid       = "YOUR_WIFI_SSID";
const char* password   = "YOUR_WIFI_PASSWORD";
const char* mqttServer = "${mqttBroker.replace("mqtt://","").replace("mqtts://","")}";
const char* topic      = "harvestcycle/sensors";

WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  client.setServer(mqttServer, 1883);
  dht.begin();
}

void loop() {
  if (!client.connected()) client.connect("harvestCycleDevice");
  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();
  String payload = "{\\"temp\\":" + String(temp) + 
                   ",\\"humidity\\":" + String(hum) + "}";
  client.publish(topic, payload.c_str());
  delay(10000); // publish every 10s
}`}
          </pre>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default DashboardDevices;
