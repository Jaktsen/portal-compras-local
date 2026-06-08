import { CaptchaService } from './catpchaService';
import { async, TestBed } from '@angular/core/testing';
import { WefClientService } from '../core/http/wef-client.service';
import { of } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { throwError } from 'rxjs/internal/observable/throwError';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';

describe('Captcha service', () => {
  let comp: CaptchaService;
  let wefClientSpy: jasmine.SpyObj<WefClientService>;
  let servicioCompartidoMock: any;

  let testData = {
    captcha: '',
    captchaImage: '',
  };

  function getMockResponse() {
    return {
      captcha: testData.captcha,
      captchaImage: testData.captchaImage
    };
  }

  function getMockResponseWithoutCaptcha() {
    return {
      captcha: null,
      captchaImage: null
    };
  }

  beforeEach(() => {
    const spy = jasmine.createSpyObj('WefClientService', ['get']);

    servicioCompartidoMock = {
      captcha: null
    };

    TestBed.configureTestingModule({
      providers: [
        CaptchaService,
        { provide: WefClientService, useValue: spy },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock }
      ],
      imports: [HttpClientModule],
    });

    comp = TestBed.get(CaptchaService);
    wefClientSpy = TestBed.get(WefClientService) as jasmine.SpyObj<WefClientService>;
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 1000000;
  });

  beforeEach(() => {
    comp.captchaBase64Image = null;
    comp.captcha = null;
    comp.errorFlag = false;
    comp.errorMessage = '';
    servicioCompartidoMock.captcha = null;
  });

  it('should getCaptcha correctly', async(() => {
    testData = {
      captcha: 'ABC123',
      captchaImage: 'xxxyyy',
    };

    wefClientSpy.get.and.returnValue(of(getMockResponse()));

    comp.getCaptcha(() => {
      expect(wefClientSpy.get).toHaveBeenCalled();
      expect(comp.captchaBase64Image).toEqual(
        'data:image/png;base64,' + testData.captchaImage
      );
      expect(comp.errorFlag).toBeFalsy();
      expect(comp.errorMessage).toEqual('');
    });
  }));

  it('should handle when no captcha data is found in a response', async(() => {
    wefClientSpy.get.and.returnValue(of(getMockResponseWithoutCaptcha()));

    comp.getCaptcha(() => {
      expect(comp.captchaBase64Image).toBeNull();
      expect(comp.errorFlag).toBeTruthy();
      expect(comp.errorMessage).toEqual('No available captcha code');
    });
  }));

  it('should handle when error happens', async(() => {
    wefClientSpy.get.and.returnValue(throwError({ status: 500 }));

    comp.getCaptcha(() => {
      expect(comp.captchaBase64Image).toBeNull();
      expect(comp.errorFlag).toBeTruthy();
      expect(comp.errorMessage).toContain('500');
    });
  }));
});