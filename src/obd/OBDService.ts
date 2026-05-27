import { bleManager } from '../ble/BLEManager';
import {
  ELM327_RESET,
  ELM327_PROTOCOL_ISO_15765_11BIT,
  ELM327_ECHO_OFF,
  ELM327_HEADER_ON,
  ELM327_LINEFEED_OFF,
  ELM327_TIMEOUT,
  ELM327_ADAPTIVE_TIMING,
  SERVICE_OBD_STANDARD,
  SERVICE_OBD_ENHANCED,
  BMW_CAN_ID_BASE,
  BMW_ZGM_ADDRESS,
  BMW_OBD_ADDRESS,
  OBD_SUCCESS,
} from '../utils/constants';

class OBDServiceSingleton {
  private initialized = false;

  async initialize(): Promise<boolean> {
    try {
      await bleManager.sendOBDCommand(ELM327_RESET);
      await this.sleep(2000);

      await bleManager.sendOBDCommand(ELM327_ECHO_OFF);
      await this.sleep(100);

      await bleManager.sendOBDCommand(ELM327_LINEFEED_OFF);
      await this.sleep(100);

      await bleManager.sendOBDCommand(ELM327_TIMEOUT);
      await this.sleep(100);

      await bleManager.sendOBDCommand(ELM327_ADAPTIVE_TIMING);
      await this.sleep(100);

      await bleManager.sendOBDCommand(`${ELM327_PROTOCOL_ISO_15765_11BIT}`);
      await this.sleep(200);

      await bleManager.sendOBDCommand(ELM327_HEADER_ON);
      await this.sleep(100);

      const version = await this.sendATCommand('ATI');
      if (version && version.includes('ELM')) {
        this.initialized = true;
        return true;
      }

      return false;
    } catch {
      this.initialized = false;
      return false;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async sendATCommand(command: string): Promise<string | null> {
    return bleManager.sendOBDCommand(command);
  }

  async requestStandardPID(pid: string): Promise<string | null> {
    const command = `${SERVICE_OBD_STANDARD}${pid}`;
    return bleManager.sendOBDCommand(command);
  }

  async requestEnhancedPID(
    sourceAddress: number,
    destinationAddress: number,
    dataIdentifier: string,
  ): Promise<string | null> {
    const canId = (BMW_CAN_ID_BASE + sourceAddress).toString(16);
    const header = `${canId}${destinationAddress.toString(16).padStart(2, '0')}`;

    const pidHex = dataIdentifier.replace('0x', '').padStart(4, '0');
    const payload = `03${SERVICE_OBD_ENHANCED.toString(16).padStart(2, '0')}${pidHex}`;

    const command = `ATSH${header}\r${payload}`;

    try {
      await bleManager.sendOBDCommand(`ATSH${header}`);
      await this.sleep(50);
      const response = await bleManager.sendOBDCommand(payload);
      return response;
    } catch {
      return null;
    }
  }

  async sendRawCommand(command: string): Promise<string | null> {
    return bleManager.sendOBDCommand(command);
  }

  async readDTCs(): Promise<string | null> {
    return this.sendATCommand('03');
  }

  async clearDTCs(): Promise<string | null> {
    return this.sendATCommand('04');
  }

  async getVehicleInfo(): Promise<Record<string, string>> {
    const info: Record<string, string> = {};

    const elmId = await this.sendATCommand('ATI');
    if (elmId) { info.elmId = elmId; }

    const vin = await this.sendATCommand('0902');
    if (vin) { info.vin = vin; }

    const calId = await this.sendATCommand('0904');
    if (calId) { info.calId = calId; }

    return info;
  }

  async testConnection(): Promise<boolean> {
    try {
      const result = await this.sendATCommand('ATZ');
      if (result && result.length > 0) {
        this.initialized = false;
        await this.sleep(2000);
        return this.initialize();
      }
      return false;
    } catch {
      return false;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const obdService = new OBDServiceSingleton();
