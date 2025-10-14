import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriaDetailPage } from './categoria-detail.page';

describe('CategoriaDetailPage', () => {
  let component: CategoriaDetailPage;
  let fixture: ComponentFixture<CategoriaDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CategoriaDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
